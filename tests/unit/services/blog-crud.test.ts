import { describe, it, expect, vi, beforeEach } from "vitest";

const mockFindBySlug = vi.fn();
const mockCreate = vi.fn();
const mockFindById = vi.fn();
const mockEnsureTagNames = vi.fn();
const mockIncrementViewCount = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

vi.mock("@/lib/repositories/blog.repository", () => ({
  blogRepository: {
    findBySlug: (...a: unknown[]) => mockFindBySlug(...a),
    create: (...a: unknown[]) => mockCreate(...a),
    findById: (...a: unknown[]) => mockFindById(...a),
    ensureTagNames: (...a: unknown[]) => mockEnsureTagNames(...a),
    incrementViewCount: (...a: unknown[]) => mockIncrementViewCount(...a),
    findAll: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock("@/lib/repositories/seo.repository", () => ({
  seoRepository: {
    upsertForBlogPost: vi.fn(),
  },
}));

vi.mock("@/lib/audit/log", () => ({
  logAction: vi.fn(),
}));

import {
  blogService,
  DuplicateSlugError,
} from "@/lib/services/blog.service";

const VALID_BODY = {
  title: { az: "Test Başlıq", en: "Test Title", ru: "Тест Заголовок" },
  excerpt: { az: "Xülasə", en: "Excerpt", ru: "Отрывок" },
  body: { az: "Mətn", en: "Body", ru: "Текст" },
  tags: [],
};

const FAKE_POST = {
  id: "post-1",
  slug: "test-basl-q",
  title: VALID_BODY.title,
  excerpt: VALID_BODY.excerpt,
  content: VALID_BODY.body,
  coverImage: null,
  published: true,
  publishedAt: new Date(),
  createdAt: new Date(),
  updatedAt: new Date(),
  readingTime: null,
  viewCount: 0,
  tags: [],
  seoMeta: null,
};

describe("blogService.createPost", () => {
  beforeEach(() => {
    mockFindBySlug.mockReset();
    mockCreate.mockReset();
    mockFindById.mockReset();
    mockEnsureTagNames.mockReset();
  });

  it("generates slug from title when no slug field provided", async () => {
    mockFindBySlug.mockResolvedValueOnce(null);
    mockEnsureTagNames.mockResolvedValueOnce(undefined);
    mockCreate.mockResolvedValueOnce(FAKE_POST);
    mockFindById.mockResolvedValueOnce(FAKE_POST);

    const result = await blogService.createPost(VALID_BODY, "admin-1");

    expect(mockCreate).toHaveBeenCalledOnce();
    const createArg = mockCreate.mock.calls[0][0] as { slug: string };
    expect(createArg.slug).toBe("test-basl-q");
    expect(result.id).toBe("post-1");
  });

  it("uses explicit slug field when provided", async () => {
    mockFindBySlug.mockResolvedValueOnce(null);
    mockEnsureTagNames.mockResolvedValueOnce(undefined);
    mockCreate.mockResolvedValueOnce({ ...FAKE_POST, slug: "custom-slug" });
    mockFindById.mockResolvedValueOnce({ ...FAKE_POST, slug: "custom-slug" });

    await blogService.createPost(
      { ...VALID_BODY, slug: "custom-slug" },
      "admin-1",
    );

    const createArg = mockCreate.mock.calls[0][0] as { slug: string };
    expect(createArg.slug).toBe("custom-slug");
  });

  it("rejects duplicate slug with DuplicateSlugError", async () => {
    mockFindBySlug.mockResolvedValueOnce(FAKE_POST);

    await expect(
      blogService.createPost(VALID_BODY, "admin-1"),
    ).rejects.toThrow(DuplicateSlugError);
  });

  it("rejects invalid payload", async () => {
    await expect(
      blogService.createPost({} as Record<string, unknown>, "admin-1"),
    ).rejects.toThrow("Invalid blog payload");
  });
});
