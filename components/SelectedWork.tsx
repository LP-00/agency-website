import Image from "next/image";
import { asset } from "@/lib/assets";
import { RichText } from "./RichText";
import { projects } from "@/data/projects";
import { SectionHeading } from "./SectionHeading";
import { ProjectVisual } from "./ProjectVisual";
import { HorizontalRail } from "./HorizontalRail";
import { WordReveal } from "./WordReveal";
import { Icon } from "./Icon";
import { Kit } from "./Kit";
export function SelectedWork() {
  return (
    <section
      id="lavori"
      className="section selected-work passo-work"
      aria-labelledby="work-heading"
    >
      <div className="container">
        <SectionHeading eyebrow="I nostri progetti" id="work-heading">
          <WordReveal text="Dal vivo è" />
          <br />
          ancora meglio.
        </SectionHeading>
        <div className="project-list">
          {projects.map((project) => (
            <article className="project" key={project.name}>
              <div className="project-copy">
                <div className="project-heading">
                  <Image
                    className="project-watermark"
                    src={asset(project.logo)}
                    alt=""
                    aria-hidden="true"
                    width={240}
                    height={160}
                    unoptimized
                  />
                  <span className="project-index" aria-hidden="true">
                    /{project.number}
                  </span>
                  <h3>
                    <a href={project.url} target="_blank" rel="noreferrer">
                      {project.name}
                      <Icon name="external" />
                      <span className="sr-only"> (nuova scheda)</span>
                    </a>
                  </h3>
                </div>
                <p>
                  <RichText text={project.description} />
                </p>
                <ul className="tags" aria-label="Caratteristiche">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
              <div className="showcase">
                <Kit
                  name={project.number === "01" ? "flower" : "spritz"}
                  className="seal seal-top"
                />
                <Kit
                  name={project.number === "01" ? "tulips" : "pasta"}
                  className="seal seal-bottom"
                />
                <HorizontalRail
                  label={`Galleria ${project.name}`}
                  className="project-gallery"
                  autoplay
                  controls={false}
                >
                  {project.images.map((image) => (
                    <a
                      className="project-slide"
                      key={image.src}
                      href={image.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${project.name}, ${image.label}. Visita il progetto (nuova scheda)`}
                    >
                      <ProjectVisual
                        src={image.src}
                        name={project.name}
                        label={image.label}
                      />
                    </a>
                  ))}
                </HorizontalRail>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
