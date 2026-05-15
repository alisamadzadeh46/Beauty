import { notFound } from "next/navigation";

import { api } from "@/lib/api";

type CmsPage = { title: string; body: string; meta_description: string };

async function getPage(slug: string): Promise<CmsPage | null> {
  try {
    return await api.get<CmsPage>(`/content/pages/${slug}/`, { auth: false });
  } catch {
    return null;
  }
}

export default async function CmsPageView({ params }: { params: { slug: string } }) {
  const page = await getPage(params.slug);
  if (!page) notFound();

  return (
    <article className="container-page max-w-3xl py-12">
      <h1 className="mb-6 font-display text-4xl">{page.title}</h1>
      <div className="prose prose-sm max-w-none whitespace-pre-line text-ink-700">
        {page.body}
      </div>
    </article>
  );
}
