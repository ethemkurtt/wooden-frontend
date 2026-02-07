import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Container,
  Title,
  Text,
  Grid,
  SimpleGrid,
  Select,
  TextInput,
  RangeSlider,
  Checkbox,
  Button,
  Group,
  Stack,
  Paper,
  Skeleton,
  Pagination,
  Box,
  Drawer,
  Badge,
  Accordion,
  rem,
  ThemeIcon,
  Divider,
  UnstyledButton,
  ScrollArea
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { 
  IconFilter, 
  IconSearch, 
  IconX, 
  IconPackage, 
  IconCategory,
  IconCurrencyLira,
  IconSparkles,
  IconSortAscending
} from '@tabler/icons-react';
import api from '../api/axios';
import ProductCard from '../components/product/ProductCard';

const sortOptions = [
  { value: 'newest', label: 'En Yeni' },
  { value: 'price_asc', label: 'Fiyat: Düşükten Yükseğe' },
  { value: 'price_desc', label: 'Fiyat: Yüksekten Düşüğe' },
  { value: 'name_asc', label: 'İsim: A-Z' },
  { value: 'name_desc', label: 'İsim: Z-A' },
  { value: 'popular', label: 'En Popüler' }
];

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterOpened, { open: openFilter, close: closeFilter }] = useDisclosure(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    minPrice: Number(searchParams.get('minPrice')) || 0,
    maxPrice: Number(searchParams.get('maxPrice')) || 50000,
    sort: searchParams.get('sort') || 'newest',
    featured: searchParams.get('featured') === 'true',
    isNew: searchParams.get('isNew') === 'true',
    onSale: searchParams.get('onSale') === 'true',
    page: Number(searchParams.get('page')) || 1
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/categories');
      return res.data?.categories || res.data || [];
    }
  });

  // Ana kategoriler ve alt kategorileri grupla
  const mainCategories = categoriesData?.filter(cat => !cat.parent) || [];
  const getChildCategories = (parentId) => 
    categoriesData?.filter(cat => cat.parent?._id === parentId || cat.parent === parentId) || [];

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.minPrice > 0) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice < 50000) params.append('maxPrice', filters.maxPrice);
      if (filters.sort) params.append('sort', filters.sort);
      if (filters.featured) params.append('featured', 'true');
      if (filters.isNew) params.append('isNew', 'true');
      if (filters.onSale) params.append('onSale', 'true');
      params.append('page', filters.page);
      params.append('limit', '12');
      
      const res = await api.get(`/products?${params}`);
      return res.data;
    }
  });

  useEffect(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 0 && value !== 50000 && value !== 1) {
        params.set(key, value);
      }
    });
    setSearchParams(params);
  }, [filters, setSearchParams]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      minPrice: 0,
      maxPrice: 50000,
      sort: 'newest',
      featured: false,
      isNew: false,
      onSale: false,
      page: 1
    });
  };

  const activeFilterCount = [
    filters.search,
    filters.category,
    filters.minPrice > 0,
    filters.maxPrice < 50000,
    filters.featured,
    filters.isNew,
    filters.onSale
  ].filter(Boolean).length;

  // Seçili kategori adı
  const selectedCategoryName = categoriesData?.find(c => c._id === filters.category)?.name;

  const FilterContent = () => (
    <Stack gap="md">
      {/* Search */}
      <TextInput
        placeholder="Ürün ara..."
        leftSection={<IconSearch size={18} />}
        value={filters.search}
        onChange={(e) => handleFilterChange('search', e.target.value)}
        size="md"
        radius="md"
        styles={{
          input: { 
            fontFamily: 'Work Sans, sans-serif',
            border: '2px solid #e9ecef',
            '&:focus': { borderColor: '#8B4513' }
          }
        }}
      />

      {/* Accordion Filters */}
      <Accordion 
        variant="separated" 
        radius="md"
        defaultValue={['categories', 'price', 'quick']}
        multiple
        styles={{
          item: {
            border: '1px solid #e9ecef',
            backgroundColor: 'white',
            '&[data-active]': {
              backgroundColor: 'white'
            }
          },
          control: {
            fontFamily: 'Work Sans, sans-serif',
            fontWeight: 600,
            '&:hover': {
              backgroundColor: '#faf8f5'
            }
          },
          label: {
            fontFamily: 'Work Sans, sans-serif'
          },
          content: {
            fontFamily: 'Work Sans, sans-serif'
          }
        }}
      >
        {/* Categories Accordion */}
        <Accordion.Item value="categories">
          <Accordion.Control icon={<IconCategory size={20} color="#8B4513" />}>
            <Group gap="xs">
              <Text>Kategoriler</Text>
              {filters.category && (
                <Badge size="sm" color="orange" variant="light">1</Badge>
              )}
            </Group>
          </Accordion.Control>
          <Accordion.Panel>
            <ScrollArea.Autosize mah={300}>
              <Stack gap={6}>
                <UnstyledButton
                  onClick={() => handleFilterChange('category', '')}
                  p="xs"
                  style={{
                    borderRadius: rem(8),
                    backgroundColor: !filters.category ? '#faf5f0' : 'transparent',
                    border: !filters.category ? '2px solid #8B4513' : '2px solid transparent',
                    transition: 'all 0.2s'
                  }}
                >
                  <Group gap="sm">
                    <Box
                      w={8}
                      h={8}
                      style={{
                        borderRadius: '50%',
                        backgroundColor: !filters.category ? '#8B4513' : '#ddd'
                      }}
                    />
                    <Text size="sm" fw={!filters.category ? 600 : 400}>
                      Tüm Kategoriler
                    </Text>
                  </Group>
                </UnstyledButton>

                {mainCategories.map((mainCat) => {
                  const children = getChildCategories(mainCat._id);
                  const isMainSelected = filters.category === mainCat._id;
                  const hasSelectedChild = children.some(c => c._id === filters.category);
                  
                  return (
                    <Box key={mainCat._id}>
                      <UnstyledButton
                        onClick={() => handleFilterChange('category', mainCat._id)}
                        p="xs"
                        w="100%"
                        style={{
                          borderRadius: rem(8),
                          backgroundColor: isMainSelected ? '#faf5f0' : 'transparent',
                          border: isMainSelected ? '2px solid #8B4513' : '2px solid transparent',
                          transition: 'all 0.2s'
                        }}
                      >
                        <Group gap="sm">
                          <Box
                            w={8}
                            h={8}
                            style={{
                              borderRadius: '50%',
                              backgroundColor: isMainSelected || hasSelectedChild ? '#8B4513' : '#ddd'
                            }}
                          />
                          <Text size="sm" fw={isMainSelected ? 600 : 500}>
                            {mainCat.name}
                          </Text>
                          {children.length > 0 && (
                            <Badge size="xs" variant="light" color="gray">
                              {children.length}
                            </Badge>
                          )}
                        </Group>
                      </UnstyledButton>
                      
                      {/* Alt kategoriler */}
                      {children.length > 0 && (
                        <Stack gap={2} pl="lg" mt={4}>
                          {children.map((child) => {
                            const isSelected = filters.category === child._id;
                            return (
                              <UnstyledButton
                                key={child._id}
                                onClick={() => handleFilterChange('category', child._id)}
                                py={6}
                                px="xs"
                                style={{
                                  borderRadius: rem(6),
                                  backgroundColor: isSelected ? 'rgba(139, 69, 19, 0.08)' : 'transparent',
                                  transition: 'all 0.2s'
                                }}
                              >
                                <Group gap="xs">
                                  <Box
                                    w={6}
                                    h={6}
                                    style={{
                                      borderRadius: '50%',
                                      backgroundColor: isSelected ? '#8B4513' : '#ccc'
                                    }}
                                  />
                                  <Text size="xs" c={isSelected ? '#8B4513' : 'dimmed'} fw={isSelected ? 600 : 400}>
                                    {child.name}
                                  </Text>
                                </Group>
                              </UnstyledButton>
                            );
                          })}
                        </Stack>
                      )}
                    </Box>
                  );
                })}
              </Stack>
            </ScrollArea.Autosize>
          </Accordion.Panel>
        </Accordion.Item>

        {/* Price Range Accordion */}
        <Accordion.Item value="price">
          <Accordion.Control icon={<IconCurrencyLira size={20} color="#8B4513" />}>
            <Group gap="xs">
              <Text>Fiyat Aralığı</Text>
              {(filters.minPrice > 0 || filters.maxPrice < 50000) && (
                <Badge size="sm" color="orange" variant="light">1</Badge>
              )}
            </Group>
          </Accordion.Control>
          <Accordion.Panel>
            <Stack gap="md">
              <RangeSlider
                min={0}
                max={50000}
                step={500}
                value={[filters.minPrice, filters.maxPrice]}
                onChange={([min, max]) => {
                  setFilters(prev => ({ ...prev, minPrice: min, maxPrice: max }));
                }}
                marks={[
                  { value: 0, label: '₺0' },
                  { value: 25000, label: '₺25K' },
                  { value: 50000, label: '₺50K' }
                ]}
                color="orange"
                size="md"
                styles={{
                  markLabel: { fontFamily: 'Work Sans, sans-serif', fontSize: rem(11) },
                  thumb: { borderColor: '#8B4513' }
                }}
              />
              <Paper p="sm" radius="md" style={{ backgroundColor: '#faf8f5' }}>
                <Group justify="space-between">
                  <Box>
                    <Text size="xs" c="dimmed">Minimum</Text>
                    <Text fw={600} c="#8B4513">₺{filters.minPrice.toLocaleString('tr-TR')}</Text>
                  </Box>
                  <Box ta="right">
                    <Text size="xs" c="dimmed">Maksimum</Text>
                    <Text fw={600} c="#8B4513">₺{filters.maxPrice.toLocaleString('tr-TR')}</Text>
                  </Box>
                </Group>
              </Paper>
            </Stack>
          </Accordion.Panel>
        </Accordion.Item>

        {/* Quick Filters Accordion */}
        <Accordion.Item value="quick">
          <Accordion.Control icon={<IconSparkles size={20} color="#8B4513" />}>
            <Group gap="xs">
              <Text>Hızlı Filtreler</Text>
              {(filters.featured || filters.isNew || filters.onSale) && (
                <Badge size="sm" color="orange" variant="light">
                  {[filters.featured, filters.isNew, filters.onSale].filter(Boolean).length}
                </Badge>
              )}
            </Group>
          </Accordion.Control>
          <Accordion.Panel>
            <Stack gap="sm">
              <Checkbox
                label={
                  <Group gap="xs">
                    <Text size="sm">Öne Çıkan Ürünler</Text>
                    <Badge size="xs" color="yellow" variant="light">⭐</Badge>
                  </Group>
                }
                checked={filters.featured}
                onChange={(e) => handleFilterChange('featured', e.target.checked)}
                color="orange"
                styles={{
                  input: { cursor: 'pointer' },
                  label: { cursor: 'pointer' }
                }}
              />
              <Checkbox
                label={
                  <Group gap="xs">
                    <Text size="sm">Yeni Ürünler</Text>
                    <Badge size="xs" color="teal" variant="light">YENİ</Badge>
                  </Group>
                }
                checked={filters.isNew}
                onChange={(e) => handleFilterChange('isNew', e.target.checked)}
                color="orange"
                styles={{
                  input: { cursor: 'pointer' },
                  label: { cursor: 'pointer' }
                }}
              />
              <Checkbox
                label={
                  <Group gap="xs">
                    <Text size="sm">İndirimli Ürünler</Text>
                    <Badge size="xs" color="red" variant="light">İNDİRİM</Badge>
                  </Group>
                }
                checked={filters.onSale}
                onChange={(e) => handleFilterChange('onSale', e.target.checked)}
                color="orange"
                styles={{
                  input: { cursor: 'pointer' },
                  label: { cursor: 'pointer' }
                }}
              />
            </Stack>
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>

      {/* Clear Filters Button */}
      {activeFilterCount > 0 && (
        <Button 
          variant="light" 
          color="red" 
          onClick={clearFilters} 
          leftSection={<IconX size={16} />}
          fullWidth
          radius="md"
          style={{ fontFamily: 'Work Sans, sans-serif' }}
        >
          Filtreleri Temizle ({activeFilterCount})
        </Button>
      )}
    </Stack>
  );

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Hero Section */}
      <Box
        py={60}
        style={{
          background: 'linear-gradient(135deg, #2d1605 0%, #4a2408 50%, #2d1605 100%)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <Box
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url(/ahsapbg.jpg)',
            backgroundSize: 'cover',
            opacity: 0.15
          }}
        />
        <Container size="xl" style={{ position: 'relative', zIndex: 1 }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Stack gap="xs" align="center" ta="center">
              <Title 
                order={1} 
                size={rem(48)}
                c="white"
                style={{ 
                  fontFamily: 'Work Sans, sans-serif',
                  fontWeight: 700,
                  textShadow: '2px 2px 4px rgba(0,0,0,0.3)'
                }}
              >
                {filters.featured ? 'Öne Çıkan Ürünler' : 
                 filters.isNew ? 'Yeni Ürünler' : 
                 filters.onSale ? 'İndirimli Ürünler' : 
                 selectedCategoryName || 'Tüm Ürünler'}
              </Title>
              <Text c="rgba(255,255,255,0.8)" size="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                {data?.total || 0} ürün bulundu
              </Text>
            </Stack>
          </motion.div>
        </Container>
      </Box>

      <Container size="xl" py="xl">
        <Grid gutter="xl">
          {/* Desktop Filters */}
          <Grid.Col span={{ base: 12, md: 3 }} visibleFrom="md">
            <Paper 
              p="lg" 
              radius="lg" 
              shadow="sm"
              style={{ 
                position: 'sticky', 
                top: 100,
                background: 'white'
              }}
            >
              <Group gap="xs" mb="lg">
                <ThemeIcon size="lg" color="orange" variant="light" radius="md">
                  <IconFilter size={20} />
                </ThemeIcon>
                <Text fw={700} size="lg" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Filtreler
                </Text>
              </Group>
              <FilterContent />
            </Paper>
          </Grid.Col>

          {/* Products */}
          <Grid.Col span={{ base: 12, md: 9 }}>
            {/* Top Bar */}
            <Paper p="md" radius="lg" shadow="sm" mb="lg" style={{ background: 'white' }}>
              <Group justify="space-between">
                <Button
                  variant="light"
                  leftSection={<IconFilter size={18} />}
                  onClick={openFilter}
                  hiddenFrom="md"
                  color="orange"
                  radius="md"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Filtreler
                  {activeFilterCount > 0 && (
                    <Badge size="sm" color="orange" ml="xs" variant="filled">{activeFilterCount}</Badge>
                  )}
                </Button>

                <Group gap="sm" ml="auto">
                  <IconSortAscending size={20} color="#8B4513" />
                  <Select
                    placeholder="Sırala"
                    data={sortOptions}
                    value={filters.sort}
                    onChange={(value) => handleFilterChange('sort', value)}
                    w={200}
                    size="sm"
                    radius="md"
                    styles={{ 
                      input: { 
                        fontFamily: 'Work Sans, sans-serif',
                        border: '2px solid #e9ecef',
                        '&:focus': { borderColor: '#8B4513' }
                      }
                    }}
                  />
                </Group>
              </Group>
            </Paper>

            {/* Active Filters Tags */}
            {activeFilterCount > 0 && (
              <Group gap="xs" mb="lg">
                {filters.category && selectedCategoryName && (
                  <Badge
                    size="lg"
                    variant="outline"
                    color="orange"
                    rightSection={
                      <IconX 
                        size={14} 
                        style={{ cursor: 'pointer' }} 
                        onClick={() => handleFilterChange('category', '')}
                      />
                    }
                    style={{ fontFamily: 'Work Sans, sans-serif' }}
                  >
                    {selectedCategoryName}
                  </Badge>
                )}
                {filters.minPrice > 0 && (
                  <Badge size="lg" variant="outline" color="orange" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Min: ₺{filters.minPrice.toLocaleString('tr-TR')}
                  </Badge>
                )}
                {filters.maxPrice < 50000 && (
                  <Badge size="lg" variant="outline" color="orange" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Max: ₺{filters.maxPrice.toLocaleString('tr-TR')}
                  </Badge>
                )}
                {filters.featured && (
                  <Badge size="lg" variant="outline" color="yellow" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Öne Çıkan
                  </Badge>
                )}
                {filters.isNew && (
                  <Badge size="lg" variant="outline" color="teal" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    Yeni
                  </Badge>
                )}
                {filters.onSale && (
                  <Badge size="lg" variant="outline" color="red" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                    İndirimli
                  </Badge>
                )}
              </Group>
            )}

            {/* Product Grid */}
            {isLoading ? (
              <SimpleGrid cols={{ base: 2, sm: 2, md: 3 }} spacing="lg">
                {[...Array(9)].map((_, i) => (
                  <Skeleton key={i} height={380} radius="lg" />
                ))}
              </SimpleGrid>
            ) : data?.products?.length === 0 ? (
              <Paper p={80} radius="lg" ta="center" shadow="sm" style={{ background: 'white' }}>
                <ThemeIcon size={100} radius="xl" color="orange" variant="light" mb="xl" mx="auto">
                  <IconPackage size={50} />
                </ThemeIcon>
                <Title order={2} mb="sm" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Ürün bulunamadı
                </Title>
                <Text c="dimmed" mb="xl" maw={400} mx="auto" style={{ fontFamily: 'Work Sans, sans-serif' }}>
                  Arama kriterlerinize uygun ürün bulunmuyor. Filtreleri değiştirmeyi deneyin.
                </Text>
                <Button 
                  size="lg"
                  color="orange" 
                  onClick={clearFilters}
                  radius="md"
                  style={{ fontFamily: 'Work Sans, sans-serif' }}
                >
                  Filtreleri Temizle
                </Button>
              </Paper>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <SimpleGrid cols={{ base: 2, sm: 2, md: 3 }} spacing="lg">
                  {data?.products?.map((product, index) => (
                    <motion.div
                      key={product._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.03 }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </SimpleGrid>
              </motion.div>
            )}

            {/* Pagination */}
            {data?.pages > 1 && (
              <Group justify="center" mt="xl">
                <Pagination
                  total={data.pages}
                  value={filters.page}
                  onChange={(page) => handleFilterChange('page', page)}
                  color="orange"
                  size="lg"
                  radius="md"
                  withEdges
                  styles={{
                    control: { 
                      fontFamily: 'Work Sans, sans-serif',
                      '&[data-active]': {
                        background: 'linear-gradient(135deg, #8B4513 0%, #A0522D 100%)'
                      }
                    }
                  }}
                />
              </Group>
            )}
          </Grid.Col>
        </Grid>

        {/* Mobile Filter Drawer */}
        <Drawer
          opened={filterOpened}
          onClose={closeFilter}
          title={
            <Group gap="xs">
              <ThemeIcon size="md" color="orange" variant="light">
                <IconFilter size={18} />
              </ThemeIcon>
              <Text fw={600} style={{ fontFamily: 'Work Sans, sans-serif' }}>Filtreler</Text>
            </Group>
          }
          size="sm"
          styles={{
            header: { backgroundColor: '#faf8f5' },
            body: { backgroundColor: '#faf8f5' }
          }}
        >
          <FilterContent />
        </Drawer>
      </Container>
    </Box>
  );
}
