import { Schema } from "effect";

// Check keys before decoding so only the technology and its resources are closed.
// A recursive excess-property check would also reject extra catalog metadata.
const strictStruct = <const Fields extends Schema.Struct.Fields>(fields: Fields) =>
  Schema.Record(Schema.String, Schema.Unknown)
    .check(Schema.isPropertyNames(Schema.Literals(Object.keys(fields))))
    .pipe(Schema.decodeTo(Schema.Struct(fields)));

const Resource = strictStruct({
  label: Schema.NonEmptyString,
  href: Schema.NonEmptyString,
});

const Catalog = Schema.Struct({
  order: Schema.Natural,
  slugs: Schema.NonEmptyArray(Schema.NonEmptyString),
  role: Schema.NonEmptyString,
});

const Technology = strictStruct({
  name: Schema.NonEmptyString,
  target: Schema.optional(Schema.NonEmptyString),
  role: Schema.NonEmptyString,
  resources: Schema.NonEmptyArray(Resource),
  catalog: Schema.optional(Catalog),
});

export const decodeTechnology = Schema.decodeUnknownSync(Technology);

export type TechnologyEntry = {
  readonly id: string;
  readonly body: string;
  readonly data: typeof Technology.Type;
};

export const technologyCatalogId = "references/technologies";
export const technologyCatalogHref = `/docs/${technologyCatalogId}`;
export const technologyHref = (slug: string) => `${technologyCatalogHref}/${slug}`;

export const requireTechnology = (
  technologies: ReadonlyArray<TechnologyEntry>,
  slug: string,
  source: string,
) => {
  const technology = technologies.find(({ id }) => id === slug);
  if (!technology) {
    throw new Error(`Unknown technology referenced by ${source}: ${slug}`);
  }
  return technology;
};
