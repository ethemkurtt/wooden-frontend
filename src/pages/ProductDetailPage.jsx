import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Container,
  Grid,
  Image,
  Title,
  Text,
  Button,
  Group,
  Stack,
  Badge,
  Tabs,
  Paper,
  Divider,
  Box,
  Breadcrumbs,
  Anchor,
  Rating,
  Textarea,
  SimpleGrid,
  Skeleton,
  ActionIcon,
  rem,
  Avatar,
  Progress,
  ThemeIcon,
  Alert
} from '@mantine/core';
import {
  IconShoppingCart,
  IconHeart,
  IconTruck,
  IconShieldCheck,
  IconRefresh,
  IconMinus,
  IconPlus,
  IconChevronRight,
  IconCheck,
  IconStar,
  IconStarFilled,
  IconAlertCircle,
  IconLock,
  IconPackage,
  IconQuote
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import api from '../api/axios';
import { useCart } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import ProductCard from '../components/product/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const { addToCart } = useCart();
  const { isAuthenticated, user, toggleFavorite } = useAuthStore();

  const { data: product, isLoading, refetch } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      const res = await api.get(`/products/${slug}`);
      return res.data?.product || res.data;
    }
  });

  // Kullanıcının bu ürünü satın alıp almadığını kontrol et
  const { data: canReview } = useQuery({
    queryKey: ['canReview', product?._id],
    queryFn: async () => {
      if (!isAuthenticated || !product?._id) return { canReview: false };
      try {
        const res = await api.get(`/products/${product._id}/can-review`);
        return res.data;
      } catch {
        return { canReview: false };
      }
    },
    enabled: !!isAuthenticated && !!product?._id
  });

  const { data: relatedProducts } = useQuery({
    queryKey: ['products', 'related', product?.category?._id],
    queryFn: async () => {
      if (!product?.category?._id) return [];
      const res = await api.get(`/products?category=${product.category._id}&limit=4`);
      return res.data?.products?.filter(p => p._id !== product._id) || [];
    },
    enabled: !!product?.category?._id
  });

  const isFavorite = user?.favorites?.includes(product?._id);
  const hasDiscount = product?.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.salePrice / product.price) * 100) 
    : 0;

  // Rating dağılımı hesapla
  const getRatingDistribution = () => {
    if (!product?.reviews?.length) return [0, 0, 0, 0, 0];
    const dist = [0, 0, 0, 0, 0];
    product.reviews.forEach(r => {
      if (r.rating >= 1 && r.rating <= 5) dist[r.rating - 1]++;
    });
    return dist.reverse();
  };

  const ratingDist = getRatingDistribution();
  const totalReviews = product?.reviews?.length || 0;
  const avgRating = totalReviews > 0 
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews 
    : 0;

  const handleAddToCart = () => {
    addToCart({
      _id: product._id,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice,
      image: product.images?.[0],
      stock: product.stock
    }, quantity);
    notifications.show({
      title: 'Sepete Eklendi',
      message: `${quantity} adet ${product.name} sepetinize eklendi`,
      color: 'green'
    });
  };

  const handleToggleFavorite = () => {
    if (!isAuthenticated) {
      notifications.show({
        title: 'Giriş Yapın',
        message: 'Favorilere eklemek için giriş yapmalısınız',
        color: 'orange'
      });
      return;
    }
    toggleFavorite(product._id);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      notifications.show({
        title: 'Giriş Yapın',
        message: 'Yorum yapmak için giriş yapmalısınız',
        color: 'orange'
      });
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment
      });
      notifications.show({
        title: 'Başarılı',
        message: 'Değerlendirmeniz eklendi',
        color: 'green'
      });
      setReviewComment('');
      setReviewRating(5);
      refetch();
    } catch (error) {
      notifications.show({
        title: 'Hata',
        message: error.response?.data?.message || 'Değerlendirme eklenemedi',
        color: 'red'
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (isLoading) {
    return (
      <Box bg="#faf8f5" mih="100vh" py="xl">
        <Container size="xl">
          <Grid gutter={60}>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Skeleton height={550} radius="lg" />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Stack gap="lg">
                <Skeleton height={30} width="40%" />
                <Skeleton height={45} width="80%" />
                <Skeleton height={50} width="35%" />
                <Skeleton height={100} />
                <Skeleton height={60} />
              </Stack>
            </Grid.Col>
          </Grid>
        </Container>
      </Box>
    );
  }

  if (!product) {
    return (
      <Box bg="#faf8f5" mih="100vh" py={100}>
        <Container size="sm">
          <Paper p={60} ta="center" radius="lg" shadow="md">
            <Text size="xl" fw={600} mb="lg">Ürün bulunamadı</Text>
            <Button component={Link} to="/urunler" size="lg" color="orange" radius="xl">
              Ürünlere Dön
            </Button>
          </Paper>
        </Container>
      </Box>
    );
  }

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Breadcrumbs */}
      <Box bg="white" py="md" style={{ borderBottom: '1px solid #eee' }}>
        <Container size="xl">
          <Breadcrumbs separator={<IconChevronRight size={14} color="#999" />}>
            <Anchor component={Link} to="/" c="dimmed" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Anasayfa
            </Anchor>
            <Anchor component={Link} to="/urunler" c="dimmed" size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Ürünler
            </Anchor>
            {product.category && (
              <Anchor 
                component={Link} 
                to={`/kategori/${product.category.slug || product.category._id}`} 
                c="dimmed" 
                size="sm"
                style={{ fontFamily: 'Work Sans, sans-serif' }}
              >
                {product.category.name || 'Kategori'}
              </Anchor>
            )}
            <Text size="sm" c="dark" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
              {product.name?.substring(0, 40)}...
            </Text>
          </Breadcrumbs>
        </Container>
      </Box>

      <Container size="xl" py={50}>
        <Paper 
          p={{ base: 'md', md: 40 }} 
          radius="lg" 
          shadow="sm"
          style={{ 
            background: 'white',
            border: '1px solid rgba(0,0,0,0.05)'
          }}
        >
          <Grid gutter={{ base: 30, md: 60 }}>
            {/* Images */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <Box
                  style={{
                    borderRadius: rem(16),
                    overflow: 'hidden',
                    background: '#f8f6f3',
                    position: 'relative'
                  }}
                >
                  {/* Badges on Image */}
                  <Box style={{ position: 'absolute', top: 16, left: 16, zIndex: 10 }}>
                    <Stack gap={8}>
                      {product.isNew && (
                        <Badge size="lg" color="teal" radius="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          YENİ
                        </Badge>
                      )}
                      {hasDiscount && (
                        <Badge size="lg" color="red" radius="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          %{discountPercent} İNDİRİM
                        </Badge>
                      )}
                      {product.stock <= 5 && product.stock > 0 && (
                        <Badge size="lg" color="orange" radius="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          Son {product.stock} Adet
                        </Badge>
                      )}
                    </Stack>
                  </Box>

                  <Image
                    src={product.images?.[selectedImage] || '/placeholder.jpg'}
                    alt={product.name}
                    h={{ base: 350, sm: 450, md: 550 }}
                    fit="contain"
                    fallbackSrc="https://placehold.co/600x600?text=Ürün"
                    p="lg"
                  />
                </Box>

                {/* Thumbnails */}
                {product.images?.length > 1 && (
                  <Group gap="sm" mt="lg" justify="center">
                    {product.images.map((img, idx) => (
                      <motion.div
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <Box
                          onClick={() => setSelectedImage(idx)}
                          style={{
                            cursor: 'pointer',
                            borderRadius: rem(12),
                            overflow: 'hidden',
                            border: selectedImage === idx 
                              ? '3px solid #8B4513' 
                              : '2px solid #e9ecef',
                            opacity: selectedImage === idx ? 1 : 0.6,
                            transition: 'all 0.2s ease',
                            background: '#f8f6f3'
                          }}
                        >
                          <Image src={img} alt="" w={75} h={75} fit="cover" />
                        </Box>
                      </motion.div>
                    ))}
                  </Group>
                )}
              </motion.div>
            </Grid.Col>

            {/* Product Info */}
            <Grid.Col span={{ base: 12, md: 6 }}>
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
              >
                <Stack gap="xl">
                  {/* Category */}
                  <Text 
                    size="sm" 
                    c="#8B4513" 
                    fw={600} 
                    tt="uppercase"
                    style={{ fontFamily: 'Work Sans, sans-serif', letterSpacing: '1px' }}
                  >
                    {product.category?.name || 'Ahşap Aksesuar'}
                  </Text>

                  {/* Title */}
                  <Title 
                    order={1} 
                    size={rem(32)}
                    style={{ 
                      fontFamily: 'Work Sans, sans-serif',
                      fontWeight: 700,
                      lineHeight: 1.3,
                      color: '#2d1605'
                    }}
                  >
                    {product.name}
                  </Title>

                  {/* Rating */}
                  {totalReviews > 0 && (
                    <Group gap="sm">
                      <Rating value={avgRating} fractions={2} readOnly color="orange" />
                      <Text size="sm" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                        ({totalReviews} değerlendirme)
                      </Text>
                    </Group>
                  )}

                  {/* Ürün Özellikleri / Varyantlar */}
                  {product.productAttributes?.length > 0 && (
                    <Group gap="xs">
                      {product.productAttributes.map((attr) => (
                        <Badge
                          key={attr._id || attr}
                          size="lg"
                          variant="light"
                          color="orange"
                          leftSection={<IconCheck size={14} />}
                          style={{ 
                            fontFamily: 'Work Sans, sans-serif',
                            fontWeight: 500
                          }}
                        >
                          {attr.name || attr}
                        </Badge>
                      ))}
                    </Group>
                  )}

                  {/* Price */}
                  <Box>
                    <Group gap="lg" align="baseline">
                      <Text 
                        size={rem(42)} 
                        fw={700} 
                        style={{ 
                          fontFamily: 'Work Sans, sans-serif',
                          color: '#8B4513'
                        }}
                      >
                        ₺{(product.salePrice || product.price)?.toLocaleString('tr-TR')}
                      </Text>
                      {hasDiscount && (
                        <Text 
                          size="xl" 
                          c="dimmed" 
                          td="line-through"
                          style={{ fontFamily: 'Work Sans, sans-serif' }}
                        >
                          ₺{product.price?.toLocaleString('tr-TR')}
                        </Text>
                      )}
                    </Group>
                    <Text size="sm" c="dimmed" mt={4} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                      KDV Dahil
                    </Text>
                  </Box>

                  {/* Stock Status */}
                  <Group gap="sm">
                    {product.stock > 0 ? (
                      <>
                        <Box 
                          w={10} 
                          h={10} 
                          style={{ 
                            borderRadius: '50%', 
                            background: product.stock <= 5 ? '#ff9800' : '#4caf50' 
                          }} 
                        />
                        <Text size="sm" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          {product.stock <= 5 ? `Son ${product.stock} adet stokta` : 'Stokta mevcut'}
                        </Text>
                      </>
                    ) : (
                      <>
                        <Box w={10} h={10} style={{ borderRadius: '50%', background: '#f44336' }} />
                        <Text size="sm" fw={500} c="red" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          Tükendi
                        </Text>
                      </>
                    )}
                  </Group>

                  <Divider color="#eee" />

                  {/* Quantity & Add to Cart */}
                  <Stack gap="lg">
                    <Group gap="xl">
                      {/* Quantity Selector */}
                      <Box>
                        <Text size="sm" fw={600} mb={8} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          Adet
                        </Text>
                        <Group 
                          gap={0}
                          style={{
                            border: '2px solid #e9ecef',
                            borderRadius: rem(12),
                            overflow: 'hidden'
                          }}
                        >
                          <ActionIcon
                            variant="subtle"
                            size={44}
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            disabled={quantity <= 1 || product.stock === 0}
                            style={{ borderRadius: 0 }}
                          >
                            <IconMinus size={18} />
                          </ActionIcon>
                          <Box 
                            w={60} 
                            ta="center" 
                            py="xs"
                            style={{ 
                              background: '#f8f6f3',
                              fontFamily: 'Work Sans, sans-serif',
                              fontWeight: 600,
                              fontSize: rem(18)
                            }}
                          >
                            {quantity}
                          </Box>
                          <ActionIcon
                            variant="subtle"
                            size={44}
                            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                            disabled={quantity >= product.stock || product.stock === 0}
                            style={{ borderRadius: 0 }}
                          >
                            <IconPlus size={18} />
                          </ActionIcon>
                        </Group>
                      </Box>
                    </Group>

                    {/* Action Buttons */}
                    <Group gap="md">
                      <Button
                        size="xl"
                        leftSection={<IconShoppingCart size={22} />}
                        onClick={handleAddToCart}
                        disabled={product.stock === 0}
                        style={{ 
                          flex: 1,
                          height: rem(56),
                          background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                          fontFamily: 'Work Sans, sans-serif',
                          fontWeight: 600,
                          fontSize: rem(16),
                          borderRadius: rem(12),
                          transition: 'all 0.3s ease'
                        }}
                      >
                        Sepete Ekle
                      </Button>

                      <ActionIcon
                        variant={isFavorite ? 'filled' : 'outline'}
                        color={isFavorite ? 'red' : 'gray'}
                        size={56}
                        radius={12}
                        onClick={handleToggleFavorite}
                        style={{
                          borderWidth: 2,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <IconHeart size={26} fill={isFavorite ? 'currentColor' : 'none'} />
                      </ActionIcon>
                    </Group>
                  </Stack>

                  {/* Features */}
                  <Box 
                    mt="md"
                    p="lg"
                    style={{
                      background: '#faf8f5',
                      borderRadius: rem(12)
                    }}
                  >
                    <SimpleGrid cols={3}>
                      {[
                        { icon: IconTruck, title: 'Ücretsiz Kargo', desc: '500₺ üzeri' },
                        { icon: IconShieldCheck, title: 'Güvenli Ödeme', desc: '256-bit SSL' },
                        { icon: IconRefresh, title: 'Kolay İade', desc: '14 gün içinde' }
                      ].map((item, idx) => (
                        <Box key={idx} ta="center">
                          <item.icon size={28} color="#8B4513" stroke={1.5} />
                          <Text size="xs" fw={600} mt={6} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                            {item.title}
                          </Text>
                          <Text size="xs" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                            {item.desc}
                          </Text>
                        </Box>
                      ))}
                    </SimpleGrid>
                  </Box>

                  {/* SKU & Brand */}
                  {(product.sku || product.brand) && (
                    <Group gap="xl">
                      {product.sku && (
                        <Text size="sm" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          <strong>SKU:</strong> {product.sku}
                        </Text>
                      )}
                      {product.brand && (
                        <Text size="sm" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          <strong>Marka:</strong> {product.brand}
                        </Text>
                      )}
                    </Group>
                  )}
                </Stack>
              </motion.div>
            </Grid.Col>
          </Grid>
        </Paper>

        {/* Açıklama ve Değerlendirmeler - Yeni Tasarım */}
        <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="xl" mt={40}>
          {/* Ürün Açıklaması */}
          <Paper p={0} radius="lg" shadow="sm" style={{ overflow: 'hidden' }}>
            <Box
              p="lg"
              style={{
                background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
              }}
            >
              <Group gap="sm">
                <ThemeIcon size="lg" variant="white" color="orange" radius="xl">
                  <IconPackage size={20} />
                </ThemeIcon>
                <Title order={3} c="white" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Ürün Açıklaması
                </Title>
              </Group>
            </Box>
            <Box p="xl">
              <Text 
                lh={2} 
                size="md"
                style={{ fontFamily: 'Work Sans, sans-serif', color: '#444' }}
              >
                {product.description || 'Bu ürün için henüz açıklama eklenmemiş.'}
              </Text>
              
              {/* Ürün Özellikleri */}
              {product.features && product.features.length > 0 && (
                <Box mt="xl">
                  <Text fw={600} mb="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Özellikler
                  </Text>
                  <Stack gap="xs">
                    {product.features.map((feature, idx) => (
                      <Group key={idx} gap="sm">
                        <ThemeIcon size="sm" color="green" variant="light" radius="xl">
                          <IconCheck size={12} />
                        </ThemeIcon>
                        <Text size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          {feature}
                        </Text>
                      </Group>
                    ))}
                  </Stack>
                </Box>
              )}
            </Box>
          </Paper>

          {/* Değerlendirmeler */}
          <Paper p={0} radius="lg" shadow="sm" style={{ overflow: 'hidden' }}>
            <Box
              p="lg"
              style={{
                background: 'linear-gradient(135deg, #D2691E 0%, #CD853F 100%)',
              }}
            >
              <Group gap="sm">
                <ThemeIcon size="lg" variant="white" color="orange" radius="xl">
                  <IconStarFilled size={20} />
                </ThemeIcon>
                <Title order={3} c="white" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Değerlendirmeler ({totalReviews})
                </Title>
              </Group>
            </Box>
            <Box p="xl">
              {/* Rating Özeti */}
              {totalReviews > 0 && (
                <Box mb="xl">
                  <Group align="flex-start" gap="xl">
                    <Box ta="center">
                      <Text size={rem(48)} fw={700} c="#8B4513" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                        {avgRating.toFixed(1)}
                      </Text>
                      <Rating value={avgRating} fractions={2} readOnly color="orange" size="sm" />
                      <Text size="xs" c="dimmed" mt={4}>{totalReviews} değerlendirme</Text>
                    </Box>
                    <Stack gap={4} style={{ flex: 1 }}>
                      {[5, 4, 3, 2, 1].map((star, idx) => (
                        <Group key={star} gap="xs" wrap="nowrap">
                          <Text size="xs" w={20}>{star}</Text>
                          <IconStarFilled size={12} color="#ffc107" />
                          <Progress 
                            value={totalReviews > 0 ? (ratingDist[idx] / totalReviews) * 100 : 0} 
                            color="orange" 
                            size="sm"
                            style={{ flex: 1 }}
                          />
                          <Text size="xs" c="dimmed" w={30}>{ratingDist[idx]}</Text>
                        </Group>
                      ))}
                    </Stack>
                  </Group>
                </Box>
              )}

              <Divider mb="lg" />

              {/* Değerlendirme Formu veya Uyarı */}
              {!isAuthenticated ? (
                <Alert 
                  icon={<IconLock size={16} />} 
                  color="orange" 
                  variant="light"
                  mb="lg"
                >
                  <Text size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Değerlendirme yapmak için <Anchor component={Link} to="/giris" fw={600}>giriş yapın</Anchor>.
                  </Text>
                </Alert>
              ) : !canReview?.canReview ? (
                <Alert 
                  icon={<IconAlertCircle size={16} />} 
                  color="blue" 
                  variant="light"
                  mb="lg"
                >
                  <Text size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Bu ürünü değerlendirmek için önce satın almanız gerekmektedir.
                  </Text>
                </Alert>
              ) : canReview?.hasReviewed ? (
                <Alert 
                  icon={<IconCheck size={16} />} 
                  color="green" 
                  variant="light"
                  mb="lg"
                >
                  <Text size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Bu ürün için zaten değerlendirme yapmışsınız.
                  </Text>
                </Alert>
              ) : (
                <Paper p="lg" radius="md" style={{ background: '#faf8f5' }} mb="lg">
                  <Text fw={600} mb="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Değerlendirmenizi Yazın
                  </Text>
                  <form onSubmit={handleSubmitReview}>
                    <Stack gap="md">
                      <Box>
                        <Text size="sm" mb="xs" fw={500} style={{ fontFamily: 'Work Sans, sans-serif' }}>
                          Puanınız
                        </Text>
                        <Rating value={reviewRating} onChange={setReviewRating} color="orange" size="lg" />
                      </Box>
                      <Textarea
                        placeholder="Bu ürün hakkındaki deneyiminizi paylaşın..."
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        minRows={3}
                        required
                        styles={{
                          input: { fontFamily: 'Work Sans, sans-serif' }
                        }}
                      />
                      <Button 
                        type="submit" 
                        loading={submittingReview}
                        style={{
                          background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)',
                          fontFamily: 'Work Sans, sans-serif'
                        }}
                      >
                        Değerlendirmeyi Gönder
                      </Button>
                    </Stack>
                  </form>
                </Paper>
              )}

              {/* Değerlendirme Listesi */}
              {product.reviews?.length > 0 ? (
                <Stack gap="md">
                  {product.reviews.slice(0, 5).map((review, idx) => (
                    <Paper 
                      key={idx} 
                      p="md" 
                      radius="md" 
                      style={{ 
                        background: '#faf8f5',
                        borderLeft: '4px solid #D2691E'
                      }}
                    >
                      <Group justify="space-between" mb="xs">
                        <Group gap="sm">
                          <Avatar color="orange" radius="xl" size="sm">
                            {review.name?.charAt(0)}
                          </Avatar>
                          <Box>
                            <Text fw={600} size="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                              {review.name}
                            </Text>
                            <Group gap={4}>
                              <Rating value={review.rating} readOnly size="xs" color="orange" />
                              {review.verified && (
                                <Badge size="xs" color="green" variant="light">
                                  Onaylı Alıcı
                                </Badge>
                              )}
                            </Group>
                          </Box>
                        </Group>
                        <Text size="xs" c="dimmed">
                          {new Date(review.createdAt).toLocaleDateString('tr-TR')}
                        </Text>
                      </Group>
                      <Text size="sm" c="dimmed" style={{ fontFamily: 'Work Sans, sans-serif' }} mt="sm">
                        <IconQuote size={14} style={{ opacity: 0.3 }} /> {review.comment}
                      </Text>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Box ta="center" py="xl">
                  <IconStarFilled size={40} color="#ddd" />
                  <Text c="dimmed" mt="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Henüz değerlendirme yapılmamış
                  </Text>
                </Box>
              )}
            </Box>
          </Paper>
        </SimpleGrid>

        {/* Related Products */}
        {relatedProducts?.length > 0 && (
          <Box mt={60}>
            <Title 
              order={2} 
              mb="xl" 
              style={{ 
                fontFamily: 'Work Sans, sans-serif',
                color: '#2d1605'
              }}
            >
              Benzer Ürünler
            </Title>
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="lg">
              {relatedProducts.slice(0, 4).map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Container>
    </Box>
  );
}
