from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from catalog.models import Category, Product

from .models import Order


class OrderTests(APITestCase):
    def setUp(self):
        users = get_user_model()
        self.user = users.objects.create_user(username='test-buyer')
        self.other = users.objects.create_user(username='test-other')
        self.password = users.objects.make_random_password() if hasattr(users.objects, 'make_random_password') else 'Test-order-only-81!'
        self.user.set_password(self.password)
        self.user.save()
        category = Category.objects.create(name='Prueba', description='Prueba')
        self.first = Product.objects.create(
            category=category, name='Primero', description='Prueba', stock=4, price='5.25'
        )
        self.last = Product.objects.create(
            category=category, name='Último', description='Prueba', stock=1, price='2.50'
        )
        self.url = '/api/orders/'

    def login(self):
        response = self.client.post('/api/auth/login/', {
            'username': self.user.username, 'password': self.password,
        })
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['user']['username'], self.user.username)
        self.client.credentials(HTTP_AUTHORIZATION=f"Token {response.data['token']}")

    def test_login_and_private_orders(self):
        invalid = self.client.post('/api/auth/login/', {'username': self.user.username, 'password': 'wrong'})
        self.assertEqual(invalid.status_code, 400)
        self.assertEqual(self.client.get(self.url).status_code, 401)
        self.assertEqual(self.client.post(self.url, {}).status_code, 401)
        Order.objects.create(user=self.other)
        self.login()
        self.assertEqual(self.client.get(self.url).data, [])

    def test_last_unit_and_rollback(self):
        self.login()
        payload = {'items': [{'product': self.last.id, 'quantity': 1}]}
        purchase = self.client.post(self.url, payload, format='json')
        self.assertEqual(purchase.status_code, 201)
        self.assertEqual(purchase.data['total'], '2.50')
        self.assertEqual(purchase.data['status'], 'pending')
        self.last.refresh_from_db()
        self.assertEqual(self.last.stock, 0)
        self.assertEqual(self.client.post(self.url, payload, format='json').status_code, 409)
        failed = {'items': [{'product': self.first.id, 'quantity': 2}, *payload['items']]}
        self.assertEqual(self.client.post(self.url, failed, format='json').status_code, 409)
        self.first.refresh_from_db()
        self.assertEqual(self.first.stock, 4)
        self.assertEqual(Order.objects.count(), 1)
        Product.objects.filter(pk=self.last.pk).update(price='8.00')
        self.assertEqual(self.client.get(self.url).data[0]['total'], '2.50')
