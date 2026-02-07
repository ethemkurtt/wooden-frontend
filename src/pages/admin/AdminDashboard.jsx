import { useQuery } from '@tanstack/react-query';
import {
  Title,
  Text,
  Paper,
  SimpleGrid,
  Group,
  ThemeIcon,
  Stack,
  Table,
  Badge,
  Skeleton,
  Box,
  rem,
  Progress
} from '@mantine/core';
import {
  IconPackage,
  IconShoppingCart,
  IconUsers,
  IconCurrencyLira,
  IconTrendingUp,
  IconAlertTriangle,
  IconCategory
} from '@tabler/icons-react';
import api from '../../api/axios';

const statusColors = {
  pending: 'yellow',
  processing: 'blue',
  shipped: 'cyan',
  delivered: 'green',
  cancelled: 'red'
};

const statusLabels = {
  pending: 'Beklemede',
  processing: 'Hazırlanıyor',
  shipped: 'Kargoda',
  delivered: 'Teslim Edildi',
  cancelled: 'İptal'
};

function StatCard({ title, value, icon: Icon, color, subtitle }) {
  return (
    <Paper 
      p="lg" 
      radius="md" 
      withBorder
      style={{
        background: 'white',
        borderColor: '#eee'
      }}
    >
      <Group justify="space-between" align="flex-start">
        <Box>
          <Text 
            size="xs" 
            c="dimmed" 
            tt="uppercase" 
            fw={600}
            style={{ fontFamily: 'Work Sans, sans-serif', letterSpacing: '0.5px' }}
          >
            {title}
          </Text>
          <Text 
            size="xl" 
            fw={700} 
            mt="xs"
            style={{ fontFamily: 'Work Sans, sans-serif', fontSize: rem(28) }}
          >
            {value}
          </Text>
          {subtitle && (
            <Text size="xs" c="dimmed" mt={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              {subtitle}
            </Text>
          )}
        </Box>
        <ThemeIcon 
          size={50} 
          radius="md" 
          color={color} 
          variant="light"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
        >
          <Icon size={26} stroke={1.5} />
        </ThemeIcon>
      </Group>
    </Paper>
  );
}

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: async () => {
      const res = await api.get('/admin/dashboard');
      return res.data;
    }
  });

  const stats = data?.stats || {};
  const recentOrders = data?.latestOrders || [];
  const lowStockProducts = data?.lowStockProducts || [];

  const statCards = [
    { 
      title: 'Toplam Ürün', 
      value: stats.totalProducts || 0, 
      icon: IconPackage, 
      color: 'blue',
      subtitle: `${stats.totalCategories || 0} kategori`
    },
    { 
      title: 'Toplam Sipariş', 
      value: stats.totalOrders || 0, 
      icon: IconShoppingCart, 
      color: 'orange',
      subtitle: `${stats.pendingOrders || 0} beklemede`
    },
    { 
      title: 'Toplam Kullanıcı', 
      value: stats.totalUsers || 0, 
      icon: IconUsers, 
      color: 'teal',
      subtitle: 'Kayıtlı üye'
    },
    { 
      title: 'Toplam Satış', 
      value: `₺${(stats.totalRevenue || 0).toLocaleString('tr-TR')}`, 
      icon: IconCurrencyLira, 
      color: 'green',
      subtitle: 'Son 30 gün'
    }
  ];

  return (
    <Stack gap="xl">
      <Box>
        <Title 
          order={2} 
          style={{ fontFamily: 'Work Sans, sans-serif', fontWeight: 700 }}
        >
          Dashboard
        </Title>
        <Text c="dimmed" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
          Mağaza genel bakış
        </Text>
      </Box>

      {/* Stats Cards */}
      <SimpleGrid cols={{ base: 1, xs: 2, md: 4 }} spacing="lg">
        {isLoading ? (
          [...Array(4)].map((_, i) => (
            <Skeleton key={i} height={120} radius="md" />
          ))
        ) : (
          statCards.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))
        )}
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        {/* Recent Orders */}
        <Paper p="lg" radius="md" withBorder>
          <Group justify="space-between" mb="lg">
            <Group gap="xs">
              <ThemeIcon size="md" variant="light" color="blue">
                <IconTrendingUp size={16} />
              </ThemeIcon>
              <Title order={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Son Siparişler
              </Title>
            </Group>
          </Group>

          {isLoading ? (
            <Stack gap="xs">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} height={40} />
              ))}
            </Stack>
          ) : (
            <Table 
              striped 
              highlightOnHover
              styles={{
                th: { fontFamily: 'Work Sans, sans-serif', fontWeight: 600, fontSize: rem(12) },
                td: { fontFamily: 'Work Sans, sans-serif', fontSize: rem(13) }
              }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Sipariş No</Table.Th>
                  <Table.Th>Müşteri</Table.Th>
                  <Table.Th>Tutar</Table.Th>
                  <Table.Th>Durum</Table.Th>
                  <Table.Th>Tarih</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {recentOrders.length === 0 ? (
                  <Table.Tr>
                    <Table.Td colSpan={5}>
                      <Text ta="center" c="dimmed" py="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                        Henüz sipariş yok
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                ) : (
                  recentOrders.map((order) => (
                    <Table.Tr key={order._id}>
                      <Table.Td>
                        <Text fw={500}>#{order.orderNumber}</Text>
                      </Table.Td>
                      <Table.Td>{order.user?.name || 'Bilinmiyor'}</Table.Td>
                      <Table.Td>₺{order.totalPrice?.toLocaleString('tr-TR') || 0}</Table.Td>
                      <Table.Td>
                        <Badge 
                          color={statusColors[order.status]} 
                          variant="light"
                          size="sm"
                          style={{ fontFamily: 'Work Sans, sans-serif' }}
                        >
                          {statusLabels[order.status]}
                        </Badge>
                      </Table.Td>
                      <Table.Td>
                        {new Date(order.createdAt).toLocaleDateString('tr-TR')}
                      </Table.Td>
                    </Table.Tr>
                  ))
                )}
              </Table.Tbody>
            </Table>
          )}
        </Paper>

        {/* Low Stock Products */}
        <Paper p="lg" radius="md" withBorder>
          <Group justify="space-between" mb="lg">
            <Group gap="xs">
              <ThemeIcon size="md" variant="light" color="orange">
                <IconAlertTriangle size={16} />
              </ThemeIcon>
              <Title order={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                Düşük Stoklu Ürünler
              </Title>
            </Group>
            <Badge color="orange" variant="light" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Dikkat
            </Badge>
          </Group>

          {isLoading ? (
            <Stack gap="xs">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} height={40} />
              ))}
            </Stack>
          ) : lowStockProducts.length === 0 ? (
            <Text c="dimmed" ta="center" py="xl" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Düşük stoklu ürün yok
            </Text>
          ) : (
            <Table
              striped
              highlightOnHover
              styles={{
                th: { fontFamily: 'Work Sans, sans-serif', fontWeight: 600, fontSize: rem(12) },
                td: { fontFamily: 'Work Sans, sans-serif', fontSize: rem(13) }
              }}
            >
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Ürün</Table.Th>
                  <Table.Th>Kategori</Table.Th>
                  <Table.Th>Stok</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {lowStockProducts.map((product) => (
                  <Table.Tr key={product._id}>
                    <Table.Td>
                      <Text fw={500} lineClamp={1}>{product.name}</Text>
                    </Table.Td>
                    <Table.Td>{product.category?.name || '-'}</Table.Td>
                    <Table.Td>
                      <Badge 
                        color={product.stock === 0 ? 'red' : 'orange'}
                        variant="filled"
                        size="sm"
                        style={{ fontFamily: 'Work Sans, sans-serif' }}
                      >
                        {product.stock} adet
                      </Badge>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}
