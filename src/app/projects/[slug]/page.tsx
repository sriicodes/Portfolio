
import { notFound } from "next/navigation";
import { projects } from "../../../data/projects";
import ProjectDetails from "../../../components/ProjectDetails";
import "./project-details.css";

export function generateStaticParams() {
  return projects.map((project) => ({
    slug: project.slug,
  }));
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const project = projects.find(
    (item) => item.slug === slug
  );

  if (!project) {
    notFound();
  }

  return <ProjectDetails project={project} />;
}
