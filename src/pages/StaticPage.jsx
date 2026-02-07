import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Title,
  Text,
  Paper,
  Box,
  Skeleton,
  Breadcrumbs,
  Anchor
} from '@mantine/core';
import { Link } from 'react-router-dom';
import api from '../api/axios';

export default function StaticPage() {
  const { slug } = useParams();

  const { data, isLoading, error } = useQuery({
    queryKey: ['page', slug],
    queryFn: async () => {
      const res = await api.get(`/pages/${slug}`);
      return res.data;
    }
  });

  if (isLoading) {
    return (
      <Box bg="#faf8f5" mih="100vh" py="xl">
        <Container size="md">
          <Skeleton height={40} width={200} mb="xl" />
          <Skeleton height={400} />
        </Container>
      </Box>
    );
  }

  if (error || !data?.page) {
    return (
      <Box bg="#faf8f5" mih="100vh" py="xl">
        <Container size="md">
          <Paper p={60} radius="lg" ta="center" shadow="sm">
            <Title order={2} mb="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Sayfa Bulunamadı
            </Title>
            <Text c="dimmed" mb="xl">
              Aradığınız sayfa mevcut değil veya kaldırılmış olabilir.
            </Text>
            <Anchor component={Link} to="/" c="#8B4513">
              Ana Sayfaya Dön
            </Anchor>
          </Paper>
        </Container>
      </Box>
    );
  }

  const page = data.page;

  return (
    <Box bg="#faf8f5" mih="100vh">
      {/* Hero */}
      <Box
        py={60}
        style={{
          background: 'linear-gradient(135deg, #2d1605 0%, #4a2408 100%)',
        }}
      >
        <Container size="md">
          <Breadcrumbs mb="md" styles={{ breadcrumb: { color: 'rgba(255,255,255,0.6)', fontFamily: 'Work Sans, sans-serif' } }}>
            <Anchor component={Link} to="/" c="rgba(255,255,255,0.6)">Ana Sayfa</Anchor>
            <Text c="white">{page.title}</Text>
          </Breadcrumbs>
          <Title order={1} c="white" style={{ fontFamily: 'Work Sans, sans-serif', fontWeight: 700 }}>
            {page.title}
          </Title>
          {page.excerpt && (
            <Text c="rgba(255,255,255,0.8)" mt="md" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              {page.excerpt}
            </Text>
          )}
        </Container>
      </Box>

      {/* Content */}
      <Container size="md" py={60}>
        <Paper p={{ base: 'lg', md: 40 }} radius="lg" shadow="sm">
          <Box 
            className="page-content"
            dangerouslySetInnerHTML={{ __html: page.content }}
            style={{ fontFamily: 'Work Sans, sans-serif' }}
          />
        </Paper>
      </Container>

      <style>{`
        .page-content {
          line-height: 1.8;
          color: #333;
        }
        .page-content h1, .page-content h2, .page-content h3 {
          font-family: 'Work Sans', sans-serif;
          color: #2d1605;
          margin-top: 1.5em;
          margin-bottom: 0.5em;
        }
        .page-content h1 { font-size: 2em; }
        .page-content h2 { font-size: 1.5em; }
        .page-content h3 { font-size: 1.25em; }
        .page-content p {
          margin-bottom: 1em;
        }
        .page-content ul, .page-content ol {
          margin-bottom: 1em;
          padding-left: 1.5em;
        }
        .page-content li {
          margin-bottom: 0.5em;
        }
        .page-content a {
          color: #8B4513;
          text-decoration: underline;
        }
        .page-content a:hover {
          color: #A0522D;
        }
      `}</style>
    </Box>
  );
}
