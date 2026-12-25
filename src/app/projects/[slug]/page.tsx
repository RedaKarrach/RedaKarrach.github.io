import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { JSX } from "react";
import { CaseFileRoute } from "@/components/site/CaseFileRoute";
import { cases, findCase } from "@/content/cases";
import { identity } from "@/content/identity";

interface RouteProps {
  readonly params: Promise<{ readonly slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): { slug: string }[] {
  return cases.map((file) => ({ slug: file.slug }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const file = findCase(slug);
  if (!file) return {};
  const title = `${file.title} · ${identity.name}`;
  return {
    title,
    description: file.line.fr,
    alternates: { canonical: `/projects/${file.slug}` },
    openGraph: { title, description: file.line.fr, url: `/projects/${file.slug}` },
  };
}

/** One page per selected project, laid out as a case file. */
export default async function Page({ params }: RouteProps): Promise<JSX.Element> {
  const { slug } = await params;
  if (!findCase(slug)) notFound();
  return <CaseFileRoute slug={slug} />;
}
