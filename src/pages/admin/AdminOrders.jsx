import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  Table,
  Group,
  Badge,
  Select,
  Stack,
  Modal,
  Image,
  Skeleton,
  Accordion,
  Pagination
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import {
  IconPackage,
  IconTruck,
  IconCheck,
  IconX,
  IconClock,
  IconEye
} from '@tabler/icons-react';
import api from '../../api/axios';

const statusConfig = {
  pending: { label: 'Beklemede', color: 'yellow', icon: IconClock },
  processing: { label: 'Hazırlanıyor', color: 'blue', icon: IconPackage },
  shipped: { label: 'Kargoda', color: 'cyan', icon: IconTruck },
  delivered: { label: 'Teslim Edildi', color: 'green', icon: IconCheck },
  cancelled: { label: 'İptal Edildi', color: 'red', icon: IconX }
};

const statusOptions = [
  { value: 'pending', label: 'Beklemede' },
  { value: 'processing', label: 'Hazırlanıyor' },
  { value: 'shipped', label: 'Kargoda' },
  { value: 'delivered', label: 'Teslim Edildi' },
  { value: 'cancelled', label: 'İptal Edildi' }
];

export default function AdminOrders() {
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailOpened, { open: openDetail, close: closeDetail }] = useDisclosure(false);
  
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'orders', page],
    queryFn: async () => {
      const res = await api.get(`/admin/orders?page=${page}&limit=10`);
      return res.data;
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }) => {
      return api.put(`/admin/orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin', 'orders']);
      notifications.show({
        title: 'Başarılı',
        message: 'Sipariş durumu güncellendi',
        color: 'green'
      });
    },
    onError: (error) => {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Güncelleme başarısız',
        color: 'red'
      });
    }
  });

  const handleViewDetail = (order) => {
    setSelectedOrder(order);
    openDetail();
  };

  return (
    <Stack gap="lg">
      <Title order={2} style={{ fontFamily: 'Playfair Display, serif' }}>
        Siparişler
      </Title>

      <Paper p="lg" radius="md" withBorder>
        {isLoading ? (
          <Stack gap="xs">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} height={60} />
            ))}
          </Stack>
        ) : (
          <>
            <Table.ScrollContainer minWidth={900}>
              <Table striped highlightOnHover>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Sipariş No</Table.Th>
                    <Table.Th>Müşteri</Table.Th>
                    <Table.Th>Ürünler</Table.Th>
                    <Table.Th>Tutar</Table.Th>
                    <Table.Th>Ödeme</Table.Th>
                    <Table.Th>Tarih</Table.Th>
                    <Table.Th>Durum</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {data?.orders?.length === 0 ? (
                    <Table.Tr>
                      <Table.Td colSpan={7}>
                        <Text ta="center" c="dimmed" py="md">
                          Sipariş bulunamadı
                        </Text>
                      </Table.Td>
                    </Table.Tr>
                  ) : (
                    data?.orders?.map((order) => (
                      <Table.Tr 
                        key={order._id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleViewDetail(order)}
                      >
                        <Table.Td>
                          <Text fw={600}>#{order.orderNumber}</Text>
                        </Table.Td>
                        <Table.Td>
                          <Stack gap={0}>
                            <Text size="sm" fw={500}>{order.user?.name || 'Bilinmiyor'}</Text>
                            <Text size="xs" c="dimmed">{order.shippingAddress?.phone}</Text>
                          </Stack>
                        </Table.Td>
                        <Table.Td>
                          <Text size="sm">{order.items?.length} ürün</Text>
                        </Table.Td>
                        <Table.Td>
                          <Text fw={600} c="orange.7">
                            ₺{order.totalPrice.toLocaleString('tr-TR')}
                          </Text>
                        </Table.Td>
                        <Table.Td>
                          <Badge variant="light" color="gray">
                            {order.paymentMethod === 'cash_on_delivery' && 'Kapıda'}
                            {order.paymentMethod === 'bank_transfer' && 'Havale'}
                            {order.paymentMethod === 'credit_card' && 'Kart'}
                          </Badge>
                        </Table.Td>
                        <Table.Td>
                          {new Date(order.createdAt).toLocaleDateString('tr-TR')}
                        </Table.Td>
                        <Table.Td onClick={(e) => e.stopPropagation()}>
                          <Select
                            size="xs"
                            data={statusOptions}
                            value={order.status}
                            onChange={(value) => updateStatusMutation.mutate({ id: order._id, status: value })}
                            styles={{
                              input: {
                                backgroundColor: statusConfig[order.status]?.color ? `var(--mantine-color-${statusConfig[order.status].color}-1)` : undefined
                              }
                            }}
                          />
                        </Table.Td>
                      </Table.Tr>
                    ))
                  )}
                </Table.Tbody>
              </Table>
            </Table.ScrollContainer>

            {data?.pages > 1 && (
              <Group justify="center" mt="lg">
                <Pagination
                  total={data.pages}
                  value={page}
                  onChange={setPage}
                  color="orange"
                />
              </Group>
            )}
          </>
        )}
      </Paper>

      {/* Order Detail Modal */}
      <Modal 
        opened={detailOpened} 
        onClose={closeDetail} 
        title={`Sipariş #${selectedOrder?.orderNumber}`}
        size="lg"
      >
        {selectedOrder && (
          <Stack gap="md">
            <Paper p="md" bg="gray.0" radius="sm">
              <Group justify="space-between">
                <div>
                  <Text size="sm" c="dimmed">Müşteri</Text>
                  <Text fw={500}>{selectedOrder.user?.name}</Text>
                  <Text size="sm" c="dimmed">{selectedOrder.user?.email}</Text>
                </div>
                <div>
                  <Text size="sm" c="dimmed">Sipariş Tarihi</Text>
                  <Text fw={500}>
                    {new Date(selectedOrder.createdAt).toLocaleDateString('tr-TR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                </div>
              </Group>
            </Paper>

            <div>
              <Text fw={600} mb="sm">Teslimat Adresi</Text>
              <Paper p="md" bg="gray.0" radius="sm">
                <Text>{selectedOrder.shippingAddress?.fullName}</Text>
                <Text size="sm" c="dimmed">{selectedOrder.shippingAddress?.phone}</Text>
                <Text size="sm" c="dimmed">
                  {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.district}/{selectedOrder.shippingAddress?.city}
                </Text>
              </Paper>
            </div>

            <div>
              <Text fw={600} mb="sm">Ürünler</Text>
              <Stack gap="xs">
                {selectedOrder.items?.map((item, idx) => (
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
                        <Text size="sm" fw={500}>{item.name}</Text>
                        <Text size="xs" c="dimmed">{item.quantity} adet × ₺{item.price.toLocaleString('tr-TR')}</Text>
                      </div>
                      <Text fw={600}>₺{(item.price * item.quantity).toLocaleString('tr-TR')}</Text>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </div>

            <Paper p="md" bg="orange.0" radius="sm">
              <Stack gap="xs">
                <Group justify="space-between">
                  <Text size="sm">Ara Toplam</Text>
                  <Text>₺{selectedOrder.itemsPrice?.toLocaleString('tr-TR')}</Text>
                </Group>
                <Group justify="space-between">
                  <Text size="sm">Kargo</Text>
                  <Text>
                    {selectedOrder.shippingPrice === 0 ? 'Ücretsiz' : `₺${selectedOrder.shippingPrice?.toLocaleString('tr-TR')}`}
                  </Text>
                </Group>
                <Group justify="space-between">
                  <Text fw={600}>Toplam</Text>
                  <Text fw={700} c="orange.7">₺{selectedOrder.totalPrice?.toLocaleString('tr-TR')}</Text>
                </Group>
              </Stack>
            </Paper>

            {selectedOrder.note && (
              <Paper p="md" bg="yellow.0" radius="sm">
                <Text size="sm" fw={500}>Müşteri Notu:</Text>
                <Text size="sm">{selectedOrder.note}</Text>
              </Paper>
            )}
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
