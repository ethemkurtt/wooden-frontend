import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Card,
  Image,
  Text,
  Badge,
  Group,
  ActionIcon,
  Box,
  Stack
} from '@mantine/core';
import { IconHeart, IconShoppingCart, IconEye } from '@tabler/icons-react';
import { useCart } from '../../store/cartStore';
import { getImageUrl } from '../../api/axios';
import { useAuthStore } from '../../store/authStore';
import { notifications } from '@mantine/notifications';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { isAuthenticated, toggleFavorite, user } = useAuthStore();
  
  const isFavorite = user?.favorites?.includes(product._id);
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round((1 - product.salePrice / product.price) * 100) 
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      _id: product._id,
      name: product.name,
      price: product.price,
      salePrice: product.salePrice,
      image: product.images?.[0] || '/placeholder.jpg',
      stock: product.stock
    });
    notifications.show({
      title: '✓ Sepete Eklendi',
      message: `${product.name} sepetinize eklendi`,
      color: 'green',
      styles: {
        root: { backgroundColor: '#2d1605' },
        title: { color: 'white' },
        description: { color: 'rgba(255,255,255,0.8)' }
      }
    });
  };

  const handleToggleFavorite = (e) => {
    e.preventDefault();
    e.stopPropagation();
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

  return (
    <motion.div
      whileHover={{ y: -10 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      <Card
        component={Link}
        to={`/urun/${product.slug}`}
        shadow="md"
        padding={0}
        radius="xl"
        style={{
          overflow: 'hidden',
          cursor: 'pointer',
          background: 'white',
          border: '1px solid rgba(139, 69, 19, 0.1)'
        }}
      >
        {/* Image Container */}
        <Box pos="relative" style={{ overflow: 'hidden' }}>
          <motion.div
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <Image
              src={getImageUrl(product.images?.[0]) || '/placeholder.jpg'}
              alt={product.name}
              h={300}
              fallbackSrc="https://placehold.co/400x400?text=Ürün"
            />
          </motion.div>
          
          {/* Overlay on hover */}
          <Box
            pos="absolute"
            top={0}
            left={0}
            right={0}
            bottom={0}
            style={{
              background: 'linear-gradient(180deg, transparent 50%, rgba(45, 22, 5, 0.8) 100%)',
              opacity: 0,
              transition: 'opacity 0.3s ease'
            }}
            className="card-overlay"
          />
          
          {/* Badges */}
          <Group 
            pos="absolute" 
            top={16} 
            left={16} 
            gap={8}
          >
            {product.isNew && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, delay: 0.1 }}
              >
                <Badge 
                  color="teal" 
                  variant="filled" 
                  size="md"
                  radius="sm"
                  styles={{
                    root: {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }
                  }}
                >
                  YENİ
                </Badge>
              </motion.div>
            )}
            {hasDiscount && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, delay: 0.2 }}
              >
                <Badge 
                  color="red" 
                  variant="filled" 
                  size="md"
                  radius="sm"
                  styles={{
                    root: {
                      boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
                    }
                  }}
                >
                  %{discountPercent}
                </Badge>
              </motion.div>
            )}
          </Group>

          {/* Action Buttons */}
          <Stack
            pos="absolute"
            top={16}
            right={16}
            gap={8}
          >
            <motion.div
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            >
              <ActionIcon
                variant="white"
                color={isFavorite ? 'red' : 'gray'}
                size="lg"
                radius="xl"
                onClick={handleToggleFavorite}
                style={{ 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  backgroundColor: 'white'
                }}
              >
                <IconHeart 
                  size={18} 
                  fill={isFavorite ? 'currentColor' : 'none'}
                />
              </ActionIcon>
            </motion.div>
          </Stack>

          {/* Quick Add Button */}
          <Box
            pos="absolute"
            bottom={16}
            left={16}
            right={16}
            style={{
              opacity: 0,
              transform: 'translateY(20px)',
              transition: 'all 0.3s ease'
            }}
            className="quick-add"
          >
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <ActionIcon
                variant="white"
                size="xl"
                radius="xl"
                onClick={handleAddToCart}
                style={{ 
                  width: '100%', 
                  height: 45,
                  boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                }}
              >
                <Group gap={8}>
                  <IconShoppingCart size={18} />
                  <Text size="sm" fw={600}>Sepete Ekle</Text>
                </Group>
              </ActionIcon>
            </motion.div>
          </Box>
        </Box>

        {/* Content */}
        <Box p="lg">
          <Text 
            size="xs" 
            c="dimmed" 
            tt="uppercase" 
            mb={6}
            style={{ letterSpacing: '1px' }}
          >
            {product.category?.name || 'Ahşap Aksesuar'}
          </Text>
          
          <Text 
            fw={600} 
            size="lg" 
            lineClamp={2} 
            mb="sm"
            style={{ 
              fontFamily: 'Work Sans, sans-serif',
              minHeight: 52
            }}
          >
            {product.name}
          </Text>

          <Group gap={8} align="center">
            <Text 
              fw={700} 
              size="xl" 
              style={{
                background: 'linear-gradient(135deg, #8B4513, #D2691E)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              ₺{(product.salePrice || product.price).toLocaleString('tr-TR')}
            </Text>
            {hasDiscount && (
              <Text size="sm" c="dimmed" td="line-through">
                ₺{product.price.toLocaleString('tr-TR')}
              </Text>
            )}
          </Group>

          {product.stock <= 5 && product.stock > 0 && (
            <Text size="xs" c="orange" mt={8} fw={500}>
              ⚡ Son {product.stock} ürün!
            </Text>
          )}
          {product.stock === 0 && (
            <Text size="xs" c="red" mt={8} fw={500}>
              Tükendi
            </Text>
          )}
        </Box>

        <style>{`
          .mantine-Card-root:hover .card-overlay {
            opacity: 1 !important;
          }
          .mantine-Card-root:hover .quick-add {
            opacity: 1 !important;
            transform: translateY(0) !important;
          }
        `}</style>
      </Card>
    </motion.div>
  );
}
