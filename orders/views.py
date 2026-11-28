from django.db import OperationalError, transaction
from django.db.models import F, Prefetch
from rest_framework import generics, status
from rest_framework.authentication import TokenAuthentication
from rest_framework.authtoken.models import Token
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from catalog.models import Product

from .models import Order, OrderItem
from .serializers import LoginSerializer, OrderInput, OrderSerializer, UserSerializer


class StockConflict(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = 'Las existencias cambiaron. Revisa tu carrito e intenta otra vez.'


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data
        token, _ = Token.objects.get_or_create(user=user)
        return Response({'user': UserSerializer(user).data, 'token': token.key})


class OrderListCreateView(generics.ListCreateAPIView):
    authentication_classes = [TokenAuthentication]
    permission_classes = [IsAuthenticated]
    serializer_class = OrderSerializer
    pagination_class = None

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related(
            Prefetch('items', queryset=OrderItem.objects.select_related('product').order_by('id'))
        )

    def create(self, request, *args, **kwargs):
        serializer = OrderInput(data=request.data)
        serializer.is_valid(raise_exception=True)
        lines = sorted(serializer.validated_data['items'], key=lambda item: item['product'])
        try:
            with transaction.atomic():
                order = Order.objects.create(user=request.user)
                for line in lines:
                    product_id = line['product']
                    quantity = line['quantity']
                    updated = Product.objects.filter(
                        pk=product_id, stock__gte=quantity
                    ).update(stock=F('stock') - quantity)
                    product = Product.objects.filter(pk=product_id).first()
                    if product is None:
                        raise ValidationError({'detail': 'Uno de los productos ya no está disponible.'})
                    if not updated:
                        raise StockConflict(f'Stock insuficiente para {product.name}.')
                    OrderItem.objects.create(
                        order=order, product=product, quantity=quantity, unit_price=product.price
                    )
        except OperationalError as error:
            if 'database is locked' not in str(error).lower():
                raise
            raise StockConflict() from error
        return Response(
            OrderSerializer(self.get_queryset().get(pk=order.pk)).data,
            status=status.HTTP_201_CREATED,
        )
