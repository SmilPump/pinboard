const DEFAULT_AVATAR_URL = "assets/images/default-avatar.svg";

// Приводят строки базы (snake_case) к формату сайта (camelCase)

export function mapProfile(row) {
  return {
    id: row.id,
    username: row.username,
    avatarUrl: row.avatar_url ?? DEFAULT_AVATAR_URL,
  };
}

export function mapPhoto(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    createdAt: row.created_at,
    owner: mapProfile(row.owner),
    // Порядок картинок задаёт поле position
    images: [...row.images].sort((a, b) => a.position - b.position),
  };
}

export function mapComment(row) {
  return {
    id: row.id,
    text: row.text,
    createdAt: row.created_at,
    author: mapProfile(row.author),
  };
}
