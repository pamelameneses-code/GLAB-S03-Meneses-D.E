from pathlib import Path
from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from catalog.models import Category, Product

CATEGORIES = {
    'Despensa': 'Alimentos básicos para tu cocina.',
    'Bebidas': 'Jugos y refrescos para acompañar tus comidas.',
    'Para llevar': 'Opciones listas para disfrutar.',
}

PRODUCTS = [
    ('Arroz', 'Despensa', 'Arroz blanco de grano largo.', '5.90', 25, 'arroz.webp'),
    ('Aceite vegetal', 'Despensa', 'Aceite vegetal para cocinar.', '8.50', 18, 'aceite.webp'),
    ('Leche', 'Despensa', 'Leche para el desayuno y la cocina.', '4.90', 24, 'leche.webp'),
    ('Chicha morada', 'Bebidas', 'Bebida de maíz morado.', '6.00', 16, 'chicha-morada.webp'),
    ('Gaseosa de cola', 'Bebidas', 'Gaseosa sabor cola.', '4.50', 20, 'coca.webp'),
    ('Jugo de naranja', 'Bebidas', 'Jugo de naranja para servir frío.', '7.50', 21, 'zumo-naranja.jpg'),
    ('Empanada', 'Para llevar', 'Empanada horneada de masa dorada.', '5.00', 14, 'empanada.png'),
    ('Sándwich de pollo', 'Para llevar', 'Sándwich con relleno de pollo.', '8.90', 10, 'sandwich-de-pollo.webp'),
]


class Command(BaseCommand):
    help = 'Load the sample catalog for laboratory 13.'

    @transaction.atomic
    def handle(self, *args, **options):
        categories = {}
        for name, description in CATEGORIES.items():
            categories[name], _ = Category.objects.get_or_create(
                name=name, defaults={'description': description}
            )

        assets = Path(__file__).resolve().parents[2] / 'demo_images'
        for name, category, description, price, stock, filename in PRODUCTS:
            if Product.objects.filter(name=name, category=categories[category]).exists():
                continue
            with (assets / filename).open('rb') as image:
                Product.objects.create(
                    name=name, category=categories[category], description=description,
                    price=price, stock=stock, image=File(image, name=filename),
                )
        self.stdout.write(self.style.SUCCESS('Catálogo de demostración disponible.'))
