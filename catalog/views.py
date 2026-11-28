from django.db.models.deletion import ProtectedError
from rest_framework import status, viewsets
from rest_framework.exceptions import APIException

from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class CategoryInUse(APIException):
    status_code = status.HTTP_409_CONFLICT
    default_detail = 'La categoría tiene productos asociados.'


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    pagination_class = None

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError as error:
            raise CategoryInUse() from error


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related('category')
    serializer_class = ProductSerializer
    pagination_class = None

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category')
        if category is not None:
            if not category.isdecimal() or len(category) > 18:
                return queryset.none()
            return queryset.filter(category_id=category)
        return queryset
