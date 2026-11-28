from decimal import Decimal

from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers

from .models import Order, OrderItem


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = ('id', 'username', 'first_name')


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, trim_whitespace=False, max_length=512)

    def validate(self, attrs):
        user = authenticate(request=self.context['request'], **attrs)
        if user is None:
            raise serializers.ValidationError('Usuario o contraseña incorrectos.')
        return user


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name')

    class Meta:
        model = OrderItem
        fields = ('product', 'product_name', 'quantity', 'unit_price')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True)
    total = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ('id', 'created_at', 'status', 'items', 'total')

    def get_total(self, order):
        total = sum((item.unit_price * item.quantity for item in order.items.all()), Decimal('0.00'))
        return format(total, '.2f')


class OrderLineInput(serializers.Serializer):
    product = serializers.IntegerField(min_value=1, max_value=2**63 - 1)
    quantity = serializers.IntegerField(min_value=1, max_value=2**31 - 1)


class OrderInput(serializers.Serializer):
    items = OrderLineInput(many=True, allow_empty=False, max_length=100)

    def validate_items(self, items):
        if len({item['product'] for item in items}) != len(items):
            raise serializers.ValidationError('Cada producto debe aparecer una sola vez.')
        return items
