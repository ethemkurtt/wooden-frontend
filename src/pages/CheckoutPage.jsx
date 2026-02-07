import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  TextInput,
  Textarea,
  Select,
  Radio,
  Divider,
  Box,
  Grid,
  Stepper,
  Alert,
  Image
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import {
  IconTruck,
  IconCreditCard,
  IconCheck,
  IconAlertCircle,
  IconCash,
  IconBuildingBank
} from '@tabler/icons-react';
import api from '../api/axios';
import { useCart } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';

const cities = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Adana', 'Konya', 
  'Gaziantep', 'Mersin', 'Diyarbakır', 'Kayseri', 'Eskişehir', 'Samsun'
];

export default function CheckoutPage() {
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const { isAuthenticated, user } = useAuthStore();

  const shippingFee = totalPrice >= 500 ? 0 : 29.90;
  const grandTotal = totalPrice + shippingFee;

  const form = useForm({
    initialValues: {
      fullName: user?.name || '',
      phone: '',
      city: '',
      district: '',
      address: '',
      note: '',
      paymentMethod: 'cash_on_delivery'
    },
    validate: {
      fullName: (value) => (value.length >= 2 ? null : 'Ad soyad gerekli'),
      phone: (value) => (/^[0-9]{10,11}$/.test(value.replace(/\s/g, '')) ? null : 'Geçerli telefon girin'),
      city: (value) => (value ? null : 'İl seçin'),
      district: (value) => (value.length >= 2 ? null : 'İlçe girin'),
      address: (value) => (value.length >= 10 ? null : 'Adres en az 10 karakter olmalı')
    }
  });

  if (!isAuthenticated) {
    return (
      <Container size="md" py={80}>
        <Paper p={60} radius="md" ta="center" withBorder>
          <Title order={2} mb="md" style={{ fontFamily: 'Playfair Display, serif' }}>
            Giriş Yapın
          </Title>
          <Text c="dimmed" mb="xl">
            Sipariş vermek için giriş yapmalısınız
          </Text>
          <Group justify="center">
            <Button component={Link} to="/giris" color="orange" size="lg">
              Giriş Yap
            </Button>
            <Button component={Link} to="/kayit" variant="outline" color="orange" size="lg">
              Kayıt Ol
            </Button>
          </Group>
        </Paper>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container size="md" py={80}>
        <Paper p={60} radius="md" ta="center" withBorder>
          <Title order={2} mb="md" style={{ fontFamily: 'Playfair Display, serif' }}>
            Sepetiniz Boş
          </Title>
          <Text c="dimmed" mb="xl">
            Sipariş vermek için sepetinize ürün ekleyin
          </Text>
          <Button component={Link} to="/urunler" color="orange" size="lg">
            Alışverişe Başla
          </Button>
        </Paper>
      </Container>
    );
  }

  const handleSubmit = async () => {
    if (active === 0) {
      const validation = form.validate();
      if (validation.hasErrors) return;
      setActive(1);
    } else if (active === 1) {
      setActive(2);
    } else {
      setLoading(true);
      setError('');
      try {
        const orderData = {
          items: items.map(item => ({
            product: item._id,
            name: item.name,
            image: item.image,
            price: item.salePrice || item.price,
            quantity: item.quantity
          })),
          shippingAddress: {
            fullName: form.values.fullName,
            phone: form.values.phone,
            city: form.values.city,
            district: form.values.district,
            address: form.values.address
          },
          paymentMethod: form.values.paymentMethod,
          itemsPrice: totalPrice,
          shippingPrice: shippingFee,
          totalPrice: grandTotal,
          note: form.values.note
        };

        const res = await api.post('/orders', orderData);
        clearCart();
        notifications.show({
          title: 'Sipariş Oluşturuldu',
          message: `Sipariş numaranız: ${res.data.orderNumber}`,
          color: 'green'
        });
        navigate('/siparislerim');
      } catch (err) {
        setError(err.response?.data?.message || 'Sipariş oluşturulamadı');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <Container size="xl" py="xl">
      <Title order={1} mb="xl" style={{ fontFamily: 'Playfair Display, serif' }}>
        Ödeme
      </Title>

      <Stepper active={active} onStepClick={setActive} color="orange" mb="xl">
        <Stepper.Step label="Teslimat" icon={<IconTruck size={18} />} />
        <Stepper.Step label="Ödeme" icon={<IconCreditCard size={18} />} />
        <Stepper.Step label="Onay" icon={<IconCheck size={18} />} />
      </Stepper>

      {error && (
        <Alert icon={<IconAlertCircle size={16} />} color="red" mb="xl">
          {error}
        </Alert>
      )}

      <Grid gutter="xl">
        <Grid.Col span={{ base: 12, md: 8 }}>
          {active === 0 && (
            <Paper p="lg" radius="md" withBorder>
              <Title order={3} mb="lg" style={{ fontFamily: 'Playfair Display, serif' }}>
                Teslimat Bilgileri
              </Title>
              <Stack gap="md">
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="Ad Soyad"
                      placeholder="Alıcı adı soyadı"
                      {...form.getInputProps('fullName')}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="Telefon"
                      placeholder="05XX XXX XX XX"
                      {...form.getInputProps('phone')}
                    />
                  </Grid.Col>
                </Grid>
                <Grid>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <Select
                      label="İl"
                      placeholder="İl seçin"
                      data={cities}
                      searchable
                      {...form.getInputProps('city')}
                    />
                  </Grid.Col>
                  <Grid.Col span={{ base: 12, sm: 6 }}>
                    <TextInput
                      label="İlçe"
                      placeholder="İlçe girin"
                      {...form.getInputProps('district')}
                    />
                  </Grid.Col>
                </Grid>
                <Textarea
                  label="Adres"
                  placeholder="Açık adres (Mahalle, Sokak, Bina No, Daire No)"
                  minRows={3}
                  {...form.getInputProps('address')}
                />
                <Textarea
                  label="Sipariş Notu (Opsiyonel)"
                  placeholder="Siparişinizle ilgili eklemek istediğiniz notlar..."
                  minRows={2}
                  {...form.getInputProps('note')}
                />
              </Stack>
            </Paper>
          )}

          {active === 1 && (
            <Paper p="lg" radius="md" withBorder>
              <Title order={3} mb="lg" style={{ fontFamily: 'Playfair Display, serif' }}>
                Ödeme Yöntemi
              </Title>
              <Radio.Group
                value={form.values.paymentMethod}
                onChange={(value) => form.setFieldValue('paymentMethod', value)}
              >
                <Stack gap="md">
                  <Paper p="lg" radius="md" withBorder style={{ cursor: 'pointer' }}>
                    <Radio
                      value="cash_on_delivery"
                      label={
                        <Group gap="md">
                          <IconCash size={24} color="#fd7e14" />
                          <div>
                            <Text fw={500}>Kapıda Ödeme</Text>
                            <Text size="sm" c="dimmed">Siparişinizi teslim alırken ödeyin</Text>
                          </div>
                        </Group>
                      }
                    />
                  </Paper>
                  <Paper p="lg" radius="md" withBorder style={{ cursor: 'pointer' }}>
                    <Radio
                      value="bank_transfer"
                      label={
                        <Group gap="md">
                          <IconBuildingBank size={24} color="#fd7e14" />
                          <div>
                            <Text fw={500}>Havale/EFT</Text>
                            <Text size="sm" c="dimmed">Banka havalesi ile ödeme yapın</Text>
                          </div>
                        </Group>
                      }
                    />
                  </Paper>
                  <Paper p="lg" radius="md" withBorder style={{ cursor: 'pointer', opacity: 0.5 }}>
                    <Radio
                      value="credit_card"
                      disabled
                      label={
                        <Group gap="md">
                          <IconCreditCard size={24} color="#adb5bd" />
                          <div>
                            <Text fw={500}>Kredi Kartı</Text>
                            <Text size="sm" c="dimmed">Yakında aktif olacak</Text>
                          </div>
                        </Group>
                      }
                    />
                  </Paper>
                </Stack>
              </Radio.Group>
            </Paper>
          )}

          {active === 2 && (
            <Paper p="lg" radius="md" withBorder>
              <Title order={3} mb="lg" style={{ fontFamily: 'Playfair Display, serif' }}>
                Sipariş Özeti
              </Title>
              
              <Box mb="lg">
                <Text fw={600} mb="sm">Teslimat Adresi</Text>
                <Paper p="md" bg="gray.0" radius="sm">
                  <Text>{form.values.fullName}</Text>
                  <Text size="sm" c="dimmed">{form.values.phone}</Text>
                  <Text size="sm" c="dimmed">
                    {form.values.address}, {form.values.district}/{form.values.city}
                  </Text>
                </Paper>
              </Box>

              <Box mb="lg">
                <Text fw={600} mb="sm">Ödeme Yöntemi</Text>
                <Paper p="md" bg="gray.0" radius="sm">
                  <Text>
                    {form.values.paymentMethod === 'cash_on_delivery' && 'Kapıda Ödeme'}
                    {form.values.paymentMethod === 'bank_transfer' && 'Havale/EFT'}
                    {form.values.paymentMethod === 'credit_card' && 'Kredi Kartı'}
                  </Text>
                </Paper>
              </Box>

              <Box>
                <Text fw={600} mb="sm">Ürünler ({items.length})</Text>
                <Stack gap="sm">
                  {items.map((item) => (
                    <Paper key={item._id} p="sm" bg="gray.0" radius="sm">
                      <Group wrap="nowrap">
                        <Image
                          src={item.image}
                          alt={item.name}
                          w={60}
                          h={60}
                          radius="sm"
                          fit="cover"
                        />
                        <div style={{ flex: 1 }}>
                          <Text size="sm" fw={500} lineClamp={1}>{item.name}</Text>
                          <Text size="xs" c="dimmed">{item.quantity} adet</Text>
                        </div>
                        <Text fw={600}>
                          ₺{((item.salePrice || item.price) * item.quantity).toLocaleString('tr-TR')}
                        </Text>
                      </Group>
                    </Paper>
                  ))}
                </Stack>
              </Box>
            </Paper>
          )}
        </Grid.Col>

        {/* Order Summary */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper p="lg" radius="md" withBorder style={{ position: 'sticky', top: 100 }}>
            <Title order={3} mb="lg" style={{ fontFamily: 'Playfair Display, serif' }}>
              Sipariş Tutarı
            </Title>

            <Stack gap="sm">
              <Group justify="space-between">
                <Text c="dimmed">Ürünler ({items.length})</Text>
                <Text fw={500}>₺{totalPrice.toLocaleString('tr-TR')}</Text>
              </Group>
              <Group justify="space-between">
                <Text c="dimmed">Kargo</Text>
                {shippingFee === 0 ? (
                  <Text fw={500} c="green">Ücretsiz</Text>
                ) : (
                  <Text fw={500}>₺{shippingFee.toLocaleString('tr-TR')}</Text>
                )}
              </Group>
              <Divider my="sm" />
              <Group justify="space-between">
                <Text fw={600} size="lg">Toplam</Text>
                <Text fw={700} size="xl" c="orange.7">
                  ₺{grandTotal.toLocaleString('tr-TR')}
                </Text>
              </Group>
            </Stack>

            <Button
              color="orange"
              size="lg"
              fullWidth
              mt="xl"
              onClick={handleSubmit}
              loading={loading}
            >
              {active === 0 && 'Devam Et'}
              {active === 1 && 'Devam Et'}
              {active === 2 && 'Siparişi Tamamla'}
            </Button>

            {active > 0 && (
              <Button
                variant="subtle"
                color="gray"
                fullWidth
                mt="sm"
                onClick={() => setActive(active - 1)}
              >
                Geri Dön
              </Button>
            )}
          </Paper>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
