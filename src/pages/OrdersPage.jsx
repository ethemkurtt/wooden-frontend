import { Navigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Title,
  Text,
  Paper,
  Stack,
  Group,
  Badge,
  Accordion,
  Image,
  Skeleton,
  ThemeIcon,
  Box,
  Button
} from '@mantine/core';
import { IconPackage, IconTruck, IconCheck, IconX, IconClock } from '@tabler/icons-react';
import api from '../api/axios';
import { useAuthStore } from '../store/authStore';

const statusConfig = {
  pending: { label: 'Beklemede', color: 'yellow', icon: IconClock },
  processing: { label: 'Hazırlanıyor', color: 'blue', icon: IconPackage },
  shipped: { label: 'Kargoda', color: 'cyan', icon: IconTruck },
  delivered: { label: 'Teslim Edildi', color: 'green', icon: IconCheck },
  cancelled: { label: 'İptal Edildi', color: 'red', icon: IconX }
};

export default function OrdersPage() {
  const { isAuthenticated } = useAuthStore();

  const { data: orders, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => {
      const res = await api.get('/orders/my-orders');
      return res.data;
    },
    enabled: isAuthenticated
  });

  if (!isAuthenticated) {
    return <Navigate to="/giris" replace />;
  }

  return (
    <Container size="md" py="xl">
      <Title order={1} mb="xl" style={{ fontFamily: 'Playfair Display, serif' }}>
        Siparişlerim
      </Title>

      {isLoading ? (
        <Stack gap="md">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} height={100} radius="md" />
          ))}
        </Stack>
      ) : orders?.length === 0 ? (
        <Paper p={60} radius="md" ta="center" withBorder>
          <ThemeIcon size={80} radius="xl" color="orange" variant="light" mx="auto" mb="lg">
            <IconPackage size={40} />
          </ThemeIcon>
          <Title order={2} mb="md" style={{ fontFamily: 'Playfair Display, serif' }}>
            Henüz Siparişiniz Yok
          </Title>
          <Text c="dimmed" mb="xl">
            İlk siparişinizi vermek için alışverişe başlayın
          </Text>
          <Button component={Link} to="/urunler" color="orange" size="lg">
            Alışverişe Başla
          </Button>
        </Paper>
      ) : (
        <Accordion variant="separated">
          {orders?.map((order) => {
            const status = statusConfig[order.status] || statusConfig.pending;
            const StatusIcon = status.icon;
            
            return (
              <Accordion.Item key={order._id} value={order._id}>
                <Accordion.Control>
                  <Group justify="space-between" wrap="nowrap">
                    <Group gap="md">
                      <ThemeIcon size={40} radius="xl" color={status.color} variant="light">
                        <StatusIcon size={20} />
                      </ThemeIcon>
                      <div>
                        <Text fw={600}>Sipariş #{order.orderNumber}</Text>
                        <Text size="sm" c="dimmed">
                          {new Date(order.createdAt).toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </Text>
                      </div>
                    </Group>
                    <Group gap="md">
                      <Badge color={status.color} variant="light" size="lg">
                        {status.label}
                      </Badge>
                      <Text fw={700} c="orange.7">
                        ₺{order.totalPrice.toLocaleString('tr-TR')}
                      </Text>
                    </Group>
                  </Group>
                </Accordion.Control>
                <Accordion.Panel>
                  <Stack gap="md">
                    {/* Items */}
                    <Box>
                      <Text fw={600} mb="sm">Ürünler</Text>
                      <Stack gap="xs">
                        {order.items.map((item, idx) => (
                          <Paper key={idx} p="sm" bg="gray.0" radius="sm">
                            <Group wrap="nowrap">
                              <Image
                                src={item.image}
                                alt={item.name}
                                w={50}
                                h={50}
                                radius="sm"
                                fit="cover"
                                fallbackSrc="https://placehold.co/50x50?text=Ürün"
                              />
                              <div style={{ flex: 1 }}>
                                <Text size="sm" fw={500} lineClamp={1}>{item.name}</Text>
                                <Text size="xs" c="dimmed">{item.quantity} adet × ₺{item.price.toLocaleString('tr-TR')}</Text>
                              </div>
                              <Text fw={600}>
                                ₺{(item.price * item.quantity).toLocaleString('tr-TR')}
                              </Text>
                            </Group>
                          </Paper>
                        ))}
                      </Stack>
                    </Box>

                    {/* Shipping Address */}
                    <Box>
                      <Text fw={600} mb="sm">Teslimat Adresi</Text>
                      <Paper p="sm" bg="gray.0" radius="sm">
                        <Text size="sm">{order.shippingAddress.fullName}</Text>
                        <Text size="sm" c="dimmed">{order.shippingAddress.phone}</Text>
                        <Text size="sm" c="dimmed">
                          {order.shippingAddress.address}, {order.shippingAddress.district}/{order.shippingAddress.city}
                        </Text>
                      </Paper>
                    </Box>

                    {/* Summary */}
                    <Paper p="sm" bg="orange.0" radius="sm">
                      <Group justify="space-between">
                        <div>
                          <Text size="sm" c="dimmed">Ara Toplam: ₺{order.itemsPrice.toLocaleString('tr-TR')}</Text>
                          <Text size="sm" c="dimmed">
                            Kargo: {order.shippingPrice === 0 ? 'Ücretsiz' : `₺${order.shippingPrice.toLocaleString('tr-TR')}`}
                          </Text>
                        </div>
                        <div>
                          <Text size="sm" c="dimmed">Ödeme Yöntemi</Text>
                          <Text size="sm" fw={500}>
                            {order.paymentMethod === 'cash_on_delivery' && 'Kapıda Ödeme'}
                            {order.paymentMethod === 'bank_transfer' && 'Havale/EFT'}
                            {order.paymentMethod === 'credit_card' && 'Kredi Kartı'}
                          </Text>
                        </div>
                      </Group>
                    </Paper>
                  </Stack>
                </Accordion.Panel>
              </Accordion.Item>
            );
          })}
        </Accordion>
      )}
    </Container>
  );
}
