import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import {
  Container,
  Title,
  Text,
  Button,
  Grid,
  Card,
  Image,
  Group,
  Stack,
  Box,
  SimpleGrid,
  ThemeIcon,
  Paper,
  Skeleton,
  Center,
  Overlay,
  AspectRatio,
  Badge
} from '@mantine/core';
import { Carousel } from '@mantine/carousel';
import {
  IconTruck,
  IconShieldCheck,
  IconRefresh,
  IconHeadset,
  IconArrowRight,
  IconLeaf,
  IconHandStop,
  IconUsers,
  IconSparkles,
  IconDiamond,
  IconHeart
} from '@tabler/icons-react';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';

const features = [
  { icon: IconHandStop, title: 'El Yapımı', desc: '%100 el işçiliği', color: 'orange' },
  { icon: IconLeaf, title: 'Doğal Ahşap', desc: 'Sürdürülebilir malzeme', color: 'green' },
  { icon: IconTruck, title: 'Ücretsiz Kargo', desc: '150₺ üzeri siparişlerde', color: 'blue' },
  { icon: IconDiamond, title: 'Premium Kalite', desc: 'Uzun ömürlü ürünler', color: 'violet' }
];

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: "easeOut" }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function HomePage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const { data: banners, isLoading: bannersLoading } = useQuery({
    queryKey: ['banners'],
    queryFn: async () => {
      const res = await api.get('/banners');
      return res.data?.banners || [];
    }
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data?.categories || res.data || [];
    }
  });

  const { data: featuredProducts, isLoading: featuredLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: async () => {
      const res = await api.get('/products/featured');
      return res.data?.products || res.data || [];
    }
  });

  const { data: newProducts, isLoading: newLoading } = useQuery({
    queryKey: ['products', 'new'],
    queryFn: async () => {
      const res = await api.get('/products/new');
      return res.data?.products || res.data || [];
    }
  });

  return (
    <Box>
      {/* Hero Section with Parallax */}
      <Box ref={heroRef} style={{ position: 'relative', overflow: 'hidden' }}>
        {bannersLoading ? (
          <Skeleton height={700} />
        ) : (
          <Carousel
            withIndicators
            loop
            height={700}
            styles={{
              indicator: {
                width: 40,
                height: 4,
                transition: 'all 0.3s',
                backgroundColor: 'rgba(255,255,255,0.4)',
                borderRadius: 2,
                '&[data-active]': {
                  backgroundColor: '#D2691E',
                  width: 60
                }
              },
              control: {
                backgroundColor: 'rgba(255,255,255,0.9)',
                border: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
                width: 50,
                height: 50,
                transition: 'all 0.3s',
                '&:hover': {
                  backgroundColor: '#D2691E',
                  color: 'white',
                  transform: 'scale(1.1)'
                }
              }
            }}
          >
            {(banners?.length > 0 ? banners : [
              { _id: '1', title: 'El Yapımı Ahşap Aksesuarlar', subtitle: 'Doğanın zarafetini tarzınıza yansıtın', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920', link: '/urunler' },
              { _id: '2', title: 'Ahşap Papyon Koleksiyonu', subtitle: 'Benzersiz tasarımlar, özel anlar için', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1920', link: '/kategori/ahsap-papyon' },
              { _id: '3', title: 'Özel Tasarım Hizmeti', subtitle: 'Hayalinizdeki aksesuarı birlikte tasarlayalım', image: 'https://images.unsplash.com/photo-1611486212355-d276af4581c0?w=1920', link: '/kategori/ozel-tasarim' }
            ]).map((banner, index) => (
              <Carousel.Slide key={banner._id}>
                <motion.div style={{ y, opacity, height: '100%' }}>
                  <Box
                    h={700}
                    style={{
                      backgroundImage: `url(${banner.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      position: 'relative'
                    }}
                  >
                    <Overlay 
                      gradient="linear-gradient(135deg, rgba(45, 22, 5, 0.9) 0%, rgba(74, 36, 8, 0.7) 40%, transparent 100%)" 
                      zIndex={1} 
                    />
                    <Container size="xl" h="100%" style={{ position: 'relative', zIndex: 2 }}>
                      <Stack justify="center" h="100%" maw={650}>
                        <motion.div
                          initial={{ opacity: 0, x: -50 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.3, duration: 0.8 }}
                        >
                          <Badge 
                            size="lg" 
                            variant="light" 
                            color="orange"
                            mb="md"
                            styles={{
                              root: {
                                background: 'rgba(210, 105, 30, 0.2)',
                                backdropFilter: 'blur(10px)'
                              }
                            }}
                          >
                            ✨ Yeni Koleksiyon
                          </Badge>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.5, duration: 0.8 }}
                        >
                          <Title 
                            order={1} 
                            c="white" 
                            size={60}
                            style={{ 
                              fontFamily: 'Work Sans, sans-serif',
                              lineHeight: 1.1,
                              textShadow: '2px 4px 20px rgba(0,0,0,0.3)'
                            }}
                          >
                            {banner.title}
                          </Title>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.7, duration: 0.8 }}
                        >
                          <Text c="rgba(255,255,255,0.85)" size="xl" mt="lg" lh={1.6}>
                            {banner.subtitle}
                          </Text>
                        </motion.div>
                        <motion.div
                          initial={{ opacity: 0, y: 30 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.9, duration: 0.8 }}
                        >
                          <Group mt="xl" gap="md">
                            <Button
                              component={Link}
                              to={banner.link || '/urunler'}
                              size="xl"
                              radius="xl"
                              rightSection={<IconArrowRight size={20} />}
                              styles={{
                                root: {
                                  background: 'linear-gradient(135deg, #D2691E, #8B4513)',
                                  transition: 'all 0.3s',
                                  '&:hover': {
                                    transform: 'translateY(-3px)',
                                    boxShadow: '0 10px 30px rgba(210, 105, 30, 0.4)'
                                  }
                                }
                              }}
                            >
                              Keşfet
                            </Button>
                            <Button
                              component={Link}
                              to="/hakkimizda"
                              size="xl"
                              radius="xl"
                              variant="outline"
                              styles={{
                                root: {
                                  borderColor: 'rgba(255,255,255,0.5)',
                                  color: 'white',
                                  '&:hover': {
                                    backgroundColor: 'rgba(255,255,255,0.1)',
                                    borderColor: 'white'
                                  }
                                }
                              }}
                            >
                              Hikayemiz
                            </Button>
                          </Group>
                        </motion.div>
                      </Stack>
                    </Container>
                  </Box>
                </motion.div>
              </Carousel.Slide>
            ))}
          </Carousel>
        )}
      </Box>

      {/* Features */}
      <Container size="xl" mt={-60} style={{ position: 'relative', zIndex: 10 }}>
        <motion.div
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          variants={staggerContainer}
        >
          <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="lg">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                variants={fadeInUp}
                whileHover={{ y: -10, transition: { duration: 0.3 } }}
              >
                <Paper 
                  p="xl" 
                  radius="xl" 
                  shadow="xl"
                  style={{
                    background: 'linear-gradient(135deg, #ffffff 0%, #faf5f0 100%)',
                    border: '1px solid rgba(139, 69, 19, 0.1)'
                  }}
                >
                  <Group wrap="nowrap" gap="md">
                    <ThemeIcon 
                      size={60} 
                      radius="xl" 
                      variant="light"
                      color={feature.color}
                      style={{
                        boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
                      }}
                    >
                      <feature.icon size={28} />
                    </ThemeIcon>
                    <div>
                      <Text fw={700} size="md">{feature.title}</Text>
                      <Text c="dimmed" size="sm">{feature.desc}</Text>
                    </div>
                  </Group>
                </Paper>
              </motion.div>
            ))}
          </SimpleGrid>
        </motion.div>
      </Container>

      {/* Categories */}
      <Box py={100}>
        <Container size="xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Stack align="center" mb={60}>
              <Badge size="lg" variant="light" color="orange">KATEGORİLER</Badge>
              <Title 
                order={2} 
                size={48} 
                ta="center" 
                style={{ fontFamily: 'Work Sans, sans-serif' }}
              >
                Koleksiyonlarımız
              </Title>
              <Text c="dimmed" size="lg" ta="center" maw={600}>
                Her biri özenle tasarlanmış el yapımı ahşap aksesuarlarımızı keşfedin
              </Text>
            </Stack>
          </motion.div>

          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={staggerContainer}
          >
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xl">
              {(categories?.length > 0 ? categories.slice(0, 8) : [
                { _id: '1', name: 'Ahşap Papyon', slug: 'ahsap-papyon', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400' },
                { _id: '2', name: 'Kol Düğmesi', slug: 'ahsap-kol-dugmesi', image: 'https://images.unsplash.com/photo-1611486212355-d276af4581c0?w=400' },
                { _id: '3', name: 'Yaka İğnesi', slug: 'ahsap-yaka-ignesi', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400' },
                { _id: '4', name: 'Ahşap Set', slug: 'ahsap-set', image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400' }
              ]).map((category, index) => (
                <motion.div
                  key={category._id}
                  variants={fadeInUp}
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  <Card
                    component={Link}
                    to={`/kategori/${category.slug}`}
                    padding={0}
                    radius="xl"
                    style={{ 
                      overflow: 'hidden', 
                      cursor: 'pointer',
                      boxShadow: '0 20px 40px rgba(0,0,0,0.1)'
                    }}
                  >
                    <AspectRatio ratio={1}>
                      <Image
                        src={category.image}
                        alt={category.name}
                        fallbackSrc="https://placehold.co/400x400?text=Kategori"
                      />
                      <Overlay 
                        gradient="linear-gradient(0deg, rgba(45, 22, 5, 0.9) 0%, rgba(45, 22, 5, 0.3) 50%, transparent 100%)" 
                        zIndex={1} 
                      />
                      <Center 
                        pos="absolute" 
                        bottom={0} 
                        left={0} 
                        right={0} 
                        p="xl" 
                        style={{ zIndex: 2 }}
                      >
                        <Text 
                          c="white" 
                          fw={700} 
                          size="xl" 
                          ta="center"
                          style={{ 
                            fontFamily: 'Work Sans, sans-serif',
                            textShadow: '0 2px 10px rgba(0,0,0,0.5)'
                          }}
                        >
                          {category.name}
                        </Text>
                      </Center>
                    </AspectRatio>
                  </Card>
                </motion.div>
              ))}
            </SimpleGrid>
          </motion.div>
        </Container>
      </Box>

      {/* Featured Products */}
      <Box 
        py={100}
        style={{
          background: 'linear-gradient(180deg, #faf5f0 0%, #f5e6d3 100%)'
        }}
      >
        <Container size="xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Group justify="space-between" align="flex-end" mb={50}>
              <div>
                <Badge size="lg" variant="light" color="orange" mb="md">ÖNE ÇIKAN</Badge>
                <Title 
                  order={2} 
                  size={42} 
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  En Beğenilen Ürünler
                </Title>
                <Text c="dimmed" mt="xs">Müşterilerimizin favorileri</Text>
              </div>
              <motion.div whileHover={{ x: 5 }}>
                <Button
                  component={Link}
                  to="/urunler?featured=true"
                  variant="subtle"
                  color="dark"
                  rightSection={<IconArrowRight size={16} />}
                  size="lg"
                >
                  Tümünü Gör
                </Button>
              </motion.div>
            </Group>
          </motion.div>

          {featuredLoading ? (
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xl">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} height={400} radius="xl" />
              ))}
            </SimpleGrid>
          ) : (
            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xl">
                {featuredProducts?.slice(0, 8).map((product, index) => (
                  <motion.div key={product._id} variants={fadeInUp}>
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </SimpleGrid>
            </motion.div>
          )}
        </Container>
      </Box>

      {/* Promo Banner */}
      <Box
        py={150}
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1920)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          position: 'relative'
        }}
      >
        <Overlay color="#2d1605" opacity={0.85} zIndex={1} />
        <Container size="md" style={{ position: 'relative', zIndex: 2 }}>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Stack align="center" ta="center">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              >
                <IconSparkles size={60} color="#D2691E" />
              </motion.div>
              <Title 
                order={2} 
                size={52} 
                c="white" 
                style={{ fontFamily: 'Work Sans, sans-serif' }}
              >
                Özel Tasarım Hizmeti
              </Title>
              <Text c="rgba(255,255,255,0.8)" size="xl" maw={600} lh={1.8}>
                Hayalinizdeki ahşap aksesuarı birlikte tasarlayalım. 
                İsminizi, özel bir tarihi veya sembolü ahşaba kazıyalım.
              </Text>
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  component={Link}
                  to="/kategori/ozel-tasarim"
                  size="xl"
                  radius="xl"
                  mt="xl"
                  rightSection={<IconHeart size={20} />}
                  styles={{
                    root: {
                      background: 'linear-gradient(135deg, #D2691E, #CD853F)',
                      boxShadow: '0 10px 40px rgba(210, 105, 30, 0.4)'
                    }
                  }}
                >
                  Tasarımını Oluştur
                </Button>
              </motion.div>
            </Stack>
          </motion.div>
        </Container>
      </Box>

      {/* New Products */}
      <Box py={100}>
        <Container size="xl">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <Group justify="space-between" align="flex-end" mb={50}>
              <div>
                <Badge size="lg" variant="filled" color="green" mb="md">YENİ</Badge>
                <Title 
                  order={2} 
                  size={42} 
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Yeni Ürünler
                </Title>
                <Text c="dimmed" mt="xs">En son eklenen tasarımlar</Text>
              </div>
              <motion.div whileHover={{ x: 5 }}>
                <Button
                  component={Link}
                  to="/urunler?isNew=true"
                  variant="subtle"
                  color="dark"
                  rightSection={<IconArrowRight size={16} />}
                  size="lg"
                >
                  Tümünü Gör
                </Button>
              </motion.div>
            </Group>
          </motion.div>

          {newLoading ? (
            <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xl">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} height={400} radius="xl" />
              ))}
            </SimpleGrid>
          ) : (
            <motion.div
              initial="initial"
              whileInView="animate"
              viewport={{ once: true }}
              variants={staggerContainer}
            >
              <SimpleGrid cols={{ base: 2, sm: 3, md: 4 }} spacing="xl">
                {newProducts?.slice(0, 8).map((product, index) => (
                  <motion.div key={product._id} variants={fadeInUp}>
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </SimpleGrid>
            </motion.div>
          )}
        </Container>
      </Box>

      {/* Why Us */}
      <Box 
        py={100}
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <Box
          style={{
            background: 'linear-gradient(135deg, rgba(45, 22, 5, 0.95), rgba(74, 36, 8, 0.9))',
            backdropFilter: 'blur(10px)'
          }}
          py={80}
        >
          <Container size="xl">
            <Grid gutter={60} align="center">
              <Grid.Col span={{ base: 12, md: 6 }}>
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <Stack gap="xl">
                    <Badge size="lg" variant="light" color="orange">NEDEN BİZ?</Badge>
                    <Title 
                      order={2} 
                      size={44} 
                      c="white"
                      style={{ fontFamily: 'Work Sans, sans-serif' }}
                    >
                      El İşçiliğinin
                      <br />
                      <Text 
                        span 
                        inherit 
                        style={{ 
                          background: 'linear-gradient(135deg, #D2691E, #CD853F)',
                          WebkitBackgroundClip: 'text',
                          WebkitTextFillColor: 'transparent'
                        }}
                      >
                        Zarafeti
                      </Text>
                    </Title>
                    <Text c="rgba(255,255,255,0.8)" size="lg" lh={1.8}>
                      Her ürünümüz, usta ellerden geçerek sizlere ulaşıyor. 
                      Doğal ahşabın eşsiz dokusunu modern tasarımlarla 
                      buluşturarak benzersiz aksesuarlar yaratıyoruz.
                    </Text>
                    <Stack gap="md" mt="lg">
                      {[
                        { icon: IconHandStop, text: 'Tamamen el yapımı ürünler' },
                        { icon: IconLeaf, text: 'Doğal ve sürdürülebilir malzemeler' },
                        { icon: IconUsers, text: 'Yerel zanaatkarlar tarafından üretim' },
                        { icon: IconSparkles, text: 'Her parça benzersiz ve özel' }
                      ].map((item, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.1, duration: 0.5 }}
                        >
                          <Group gap="md">
                            <ThemeIcon size={50} radius="xl" color="orange" variant="light">
                              <item.icon size={24} />
                            </ThemeIcon>
                            <Text c="white" fw={500} size="lg">{item.text}</Text>
                          </Group>
                        </motion.div>
                      ))}
                    </Stack>
                  </Stack>
                </motion.div>
              </Grid.Col>
              <Grid.Col span={{ base: 12, md: 6 }}>
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                >
                  <SimpleGrid cols={2} spacing="md">
                    {[
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
                      'https://images.unsplash.com/photo-1611486212355-d276af4581c0?w=400',
                      'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=400',
                      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400'
                    ].map((img, index) => (
                      <motion.div
                        key={index}
                        whileHover={{ scale: 1.05, rotate: index % 2 === 0 ? 2 : -2 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <Image
                          src={img}
                          alt="El yapımı"
                          radius="xl"
                          h={200}
                          style={{
                            boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                            marginTop: index % 2 === 1 ? 30 : 0
                          }}
                        />
                      </motion.div>
                    ))}
                  </SimpleGrid>
                </motion.div>
              </Grid.Col>
            </Grid>
          </Container>
        </Box>
      </Box>
    </Box>
  );
}
