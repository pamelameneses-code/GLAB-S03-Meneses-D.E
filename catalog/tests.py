from pathlib import Path
from tempfile import TemporaryDirectory

from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from rest_framework.test import APITestCase

from .models import Product


class CatalogTests(APITestCase):
    products = '/api/catalog/products/'
    categories = '/api/catalog/categories/'

    def setUp(self):
        media = self.enterContext(TemporaryDirectory())
        self.enterContext(self.settings(MEDIA_ROOT=media))
        call_command('seed_catalog', verbosity=0)

    def test_catalog_lists_nested_categories_and_filters_products(self):
        response = self.client.get(self.products, HTTP_ORIGIN='http://127.0.0.1:5191')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Access-Control-Allow-Origin'], 'http://127.0.0.1:5191')
        self.assertEqual(len(response.data), 8)
        self.assertEqual(len(self.client.get(self.categories).data), 3)
        category = response.data[0]['category']
        self.assertTrue(category['description'])
        filtered = self.client.get(self.products, {'category': category['id']}).data
        self.assertEqual(len(filtered), 3)
        self.assertTrue(all(item['category'] == category for item in filtered))
        self.assertTrue(response.data[0]['image'].startswith('http://testserver/media/catalog/'))
        image = Product.objects.get(pk=response.data[0]['id']).image
        self.assertTrue(image.storage.exists(image.name))

    def test_product_create_edit_and_delete(self):
        category = self.client.get(self.categories).data[0]
        image = Path(__file__).parent / 'demo_images' / 'arroz.webp'
        fields = {
            'name': 'Producto de prueba', 'description': 'Registro temporal.',
            'price': '4.50', 'stock': 5, 'category_id': category['id'],
            'image': SimpleUploadedFile(image.name, image.read_bytes(), 'image/webp'),
        }
        created = self.client.post(self.products, fields, format='multipart')
        self.assertEqual(created.status_code, 201, created.data)
        url = f"{self.products}{created.data['id']}/"
        self.assertEqual(self.client.get(url).data['category'], category)
        invalid = self.client.patch(url, {'stock': -1})
        self.assertEqual(invalid.status_code, 400)
        updated = self.client.patch(url, {'price': '5.75', 'stock': 8})
        self.assertEqual(updated.status_code, 200)
        self.assertEqual(updated.data['price'], '5.75')
        self.assertEqual(updated.data['image'], created.data['image'])
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertEqual(self.client.get(url).status_code, 404)

    def test_category_crud_and_protected_delete(self):
        created = self.client.post(self.categories, {'name': 'Temporal', 'description': 'Prueba'})
        self.assertEqual(created.status_code, 201)
        url = f"{self.categories}{created.data['id']}/"
        self.assertEqual(self.client.get(url).status_code, 200)
        self.assertEqual(self.client.patch(url, {'name': 'Actualizada'}).data['name'], 'Actualizada')
        self.assertEqual(self.client.delete(url).status_code, 204)
        used = self.client.get(self.products).data[0]['category']['id']
        self.assertEqual(self.client.delete(f'{self.categories}{used}/').status_code, 409)
