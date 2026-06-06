import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/sections/section-heading";
import { getInstagramPosts, INSTAGRAM_PROFILE_URL } from "@/lib/instagram";

export async function InstagramFeed() {
  const posts = await getInstagramPosts(8);
  if (posts.length === 0) return null;

  return (
    <section className="border-t border-cream bg-ivory">
      <Container className="py-16">
        <div className="mb-8 flex items-end justify-between gap-4">
          <SectionHeading title="From our Instagram" subtitle="@mishreebrassworks" />
          <a
            href={INSTAGRAM_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 text-sm font-medium text-maroon hover:underline"
          >
            Follow
          </a>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {posts.map((post) => {
            const tile = (
              <div className="relative aspect-square overflow-hidden rounded-md bg-cream">
                <Image
                  src={post.imageUrl}
                  alt={post.caption ?? "Instagram post"}
                  fill
                  sizes="(min-width: 640px) 25vw, 50vw"
                  className="object-cover transition-transform duration-500 hover:scale-105"
                />
              </div>
            );

            return post.productHandle ? (
              <Link key={post.id} href={`/products/${post.productHandle}`}>
                {tile}
              </Link>
            ) : (
              <a key={post.id} href={post.permalink} target="_blank" rel="noopener noreferrer">
                {tile}
              </a>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
