import { storefront } from "@/lib/shopify/client";
import { SHOPIFY_BLOG_HANDLE } from "@/lib/shopify/constants";
import { ARTICLE_CARD_FRAGMENT, ARTICLE_DETAIL_FRAGMENT } from "@/lib/shopify/fragments/article";
import { GET_ARTICLE, GET_ARTICLES } from "@/lib/shopify/queries/blog";
import { mapArticle, mapArticleSummary } from "@/lib/shopify/mappers";
import type { GetArticleQuery, GetArticlesQuery } from "@/types/storefront.generated";
import type { Article, ArticleSummary } from "@/types/blog";

export async function getArticles(first = 20): Promise<ArticleSummary[]> {
  const data = await storefront<GetArticlesQuery>(GET_ARTICLES + ARTICLE_CARD_FRAGMENT, { first });
  return data.articles.nodes.map(mapArticleSummary);
}

export async function getArticle(handle: string): Promise<Article | null> {
  const data = await storefront<GetArticleQuery>(GET_ARTICLE + ARTICLE_DETAIL_FRAGMENT, {
    blogHandle: SHOPIFY_BLOG_HANDLE,
    handle,
  });
  const node = data.blog?.articleByHandle;
  return node ? mapArticle(node) : null;
}
