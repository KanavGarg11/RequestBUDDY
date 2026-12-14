// starter sample data targeting public CORS-friendly APIs so users can test right away
// 86400000 ms = 1 day, just making timestamps look realistic

export const SAMPLE_COLLECTIONS = [
  {
    id: 'col_sample_jsonplaceholder',
    name: 'Sample: JSONPlaceholder API',
    description: 'Public mock REST API for testing and prototyping',
    // links to request objects by id (kind of like foreign keys in sql)
    requestIds: ['req_sample_get_posts', 'req_sample_post_post', 'req_sample_get_single'],
    createdAt: Date.now() - 86400000 * 2,
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'col_sample_dummyjson',
    name: 'Sample: DummyJSON Products',
    description: 'E-commerce mock data with search and pagination',
    requestIds: ['req_sample_get_products'],
    createdAt: Date.now() - 86400000,
    updatedAt: Date.now() - 86400000,
  },
];

export const SAMPLE_REQUESTS = [
  {
    id: 'req_sample_get_posts',
    name: 'Get All Posts (Sample)',
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/posts',
    params: [
      { id: 'p1', key: '_limit', value: '10', enabled: true },
      { id: 'p2', key: '_page', value: '1', enabled: true },
    ],
    headers: [
      { id: 'h1', key: 'Accept', value: 'application/json', enabled: true },
    ],
    bodyMode: 'none',
    body: '',
    collectionId: 'col_sample_jsonplaceholder',
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'req_sample_post_post',
    name: 'Create New Post (Sample)',
    method: 'POST',
    url: 'https://jsonplaceholder.typicode.com/posts',
    params: [],
    headers: [
      { id: 'h2', key: 'Content-Type', value: 'application/json', enabled: true },
      { id: 'h3', key: 'Accept', value: 'application/json', enabled: true },
    ],
    bodyMode: 'json',
    // pretty format sample JSON with 2 spaces indent
    body: JSON.stringify(
      {
        title: 'Interview Preparation',
        body: 'Building RequestBUDDY to master frontend architecture and networking!',
        userId: 1,
      },
      null,
      2
    ),
    collectionId: 'col_sample_jsonplaceholder',
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'req_sample_get_single',
    name: 'Get Post by ID (Sample)',
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/posts/1',
    params: [],
    headers: [],
    bodyMode: 'none',
    body: '',
    collectionId: 'col_sample_jsonplaceholder',
    updatedAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'req_sample_get_products',
    name: 'Search Products (Sample)',
    method: 'GET',
    url: 'https://dummyjson.com/products/search',
    params: [
      { id: 'p3', key: 'q', value: 'laptop', enabled: true },
    ],
    headers: [],
    bodyMode: 'none',
    body: '',
    collectionId: 'col_sample_dummyjson',
    updatedAt: Date.now() - 86400000,
  },
];

export const SAMPLE_HISTORY = [
  {
    id: 'hist_1',
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/posts?_limit=10',
    timestamp: Date.now() - 1000 * 60 * 15,
    status: 200,
    durationMs: 142,
    requestSnapshot: SAMPLE_REQUESTS[0],
  },
  {
    id: 'hist_2',
    method: 'POST',
    url: 'https://jsonplaceholder.typicode.com/posts',
    timestamp: Date.now() - 1000 * 60 * 45,
    status: 201,
    durationMs: 238,
    requestSnapshot: SAMPLE_REQUESTS[1],
  },
];
