import { Link } from 'react-router-dom';
import {
  Container,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Paper,
  Image,
  ActionIcon,
  NumberInput,
  Divider,
  Box,
  Grid,
  ThemeIcon
} from '@mantine/core';
import {
  IconShoppingCart,
  IconTrash,
  IconMinus,
  IconPlus,
  IconTruck,
  IconArrowRight
} from '@tabler/icons-react';
import { useCart } from '../store/cartStore';

export default function CartPage() {
  const { items, totalItems, totalPrice, removeFromCart, updateQuantity, clearCart } = useCart();

  const shippingFee = totalPrice >= 500 ? 0 : 29.90;
  const grandTotal = totalPrice + shippingFee;

  if (items.length === 0) {
    return (
      <Container size="md" py={80}>
        <Paper p={60} radius="md" ta="center" withBorder>
          <ThemeIcon size={80} radius="xl" color="orange" variant="light" mx="auto" mb="lg">
            <IconShoppingCart size={40} />
          </ThemeIcon>
          <Title order={2} mb="md" style={{ fontFamily: 'Playfair Display, serif' }}>
            Sepetiniz Boş
          </Title>
          <Text c="dimmed" mb="xl">
            Henüz sepetinize ürün eklemediniz
          </Text>
          <Button component={Link} to="/urunler" color="orange" size="lg">
            Alışverişe Başla
          </Button>
        </Paper>
      </Container>
    );
  }

  return (
    <Container size="xl" py="xl">
      <Title order={1} mb="xl" style={{ fontFamily: 'Playfair Display, serif' }}>
        Sepetim ({totalItems} ürün)
      </Title>

      <Grid gutter="xl">
        {/* Cart Items */}
        <Grid.Col span={{ base: 12, md: 8 }}>
          <Paper p="lg" radius="md" withBorder>
            <Stack gap="lg">
              {items.map((item) => (
                <Box key={item._id}>
                  <Group wrap="nowrap" align="flex-start">
                    <Box
                      w={120}
                      h={120}
                      style={{ borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}
                    >
                      <Image
                        src={item.image}
                        alt={item.name}
                        w={120}
                        h={120}
                        fit="cover"
                        fallbackSrc="https://placehold.co/120x120?text=Ürün"
                      />
                    </Box>
                    <Stack gap="xs" style={{ flex: 1 }}>
                      <Group justify="space-between">
                        <Text
                          component={Link}
                          to={`/urun/${item.slug || item._id}`}
                          fw={600}
                          lineClamp={2}
                          style={{ fontFamily: 'Playfair Display, serif' }}
                        >
                          {item.name}
                        </Text>
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          onClick={() => removeFromCart(item._id)}
                        >
                          <IconTrash size={18} />
                        </ActionIcon>
                      </Group>
                      
                      <Group gap="md" align="center">
                        {item.salePrice ? (
                          <>
                            <Text fw={700} c="orange.7">
                              ₺{item.salePrice.toLocaleString('tr-TR')}
                            </Text>
                            <Text size="sm" c="dimmed" td="line-through">
                              ₺{item.price.toLocaleString('tr-TR')}
                            </Text>
                          </>
                        ) : (
                          <Text fw={700} c="orange.7">
                            ₺{item.price.toLocaleString('tr-TR')}
                          </Text>
                        )}
                      </Group>

                      <Group justify="space-between" mt="xs">
                        <Group gap={0}>
                          <ActionIcon
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                          >
                            <IconMinus size={14} />
                          </ActionIcon>
                          <NumberInput
                            value={item.quantity}
                            onChange={(val) => updateQuantity(item._id, val)}
                            min={1}
                            max={item.stock}
                            w={50}
                            hideControls
                            size="xs"
                            styles={{ input: { textAlign: 'center', border: 'none' } }}
                          />
                          <ActionIcon
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            disabled={item.quantity >= item.stock}
                          >
                            <IconPlus size={14} />
                          </ActionIcon>
                        </Group>
                        <Text fw={600}>
                          ₺{((item.salePrice || item.price) * item.quantity).toLocaleString('tr-TR')}
                        </Text>
                      </Group>
                    </Stack>
                  </Group>
                  <Divider mt="lg" />
                </Box>
              ))}
            </Stack>

            <Group justify="space-between" mt="lg">
              <Button
                variant="subtle"
                color="red"
                onClick={clearCart}
                leftSection={<IconTrash size={16} />}
              >
                Sepeti Temizle
              </Button>
              <Button
                component={Link}
                to="/urunler"
                variant="subtle"
                color="orange"
              >
                Alışverişe Devam Et
              </Button>
            </Group>
          </Paper>
        </Grid.Col>

        {/* Order Summary */}
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Paper p="lg" radius="md" withBorder>
            <Title order={3} mb="lg" style={{ fontFamily: 'Playfair Display, serif' }}>
              Sipariş Özeti
            </Title>

            <Stack gap="sm">
              <Group justify="space-between">
                <Text c="dimmed">Ara Toplam</Text>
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
              {totalPrice < 500 && (
                <Paper p="sm" bg="orange.0" radius="sm">
                  <Group gap="xs">
                    <IconTruck size={16} color="#fd7e14" />
                    <Text size="xs" c="orange.8">
                      ₺{(500 - totalPrice).toLocaleString('tr-TR')} daha ekleyin, kargo bedava!
                    </Text>
                  </Group>
                </Paper>
              )}
              <Divider my="sm" />
              <Group justify="space-between">
                <Text fw={600} size="lg">Toplam</Text>
                <Text fw={700} size="xl" c="orange.7">
                  ₺{grandTotal.toLocaleString('tr-TR')}
                </Text>
              </Group>
            </Stack>

            <Button
              component={Link}
              to="/odeme"
              color="orange"
              size="lg"
              fullWidth
              mt="xl"
              rightSection={<IconArrowRight size={18} />}
            >
              Ödemeye Geç
            </Button>

            <Text size="xs" c="dimmed" ta="center" mt="md">
              Güvenli ödeme ile alışverişinizi tamamlayın
            </Text>
          </Paper>
        </Grid.Col>
      </Grid>
    </Container>
  );
}
