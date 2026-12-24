import { Schema } from "effect";
import { TechnologySlug } from "./routes";

// Check keys before decoding so only the technology and its resources are closed.
// A recursive excess-property check would also reject extra catalog metadata.
const strictStruct = <const Fields extends Schema.Struct.Fields>(fields: Fields) =>
  Schema.Record(Schema.String, Schema.Unknown)
    .check(Schema.isPropertyNames(Schema.Literals(Object.keys(fields))))
    .pipe(Schema.decodeTo(Schema.Struct(fields)));

const Text = Schema.NonEmptyString.check(Schema.isTrimmed());
const ResourceUrl = Text.check(
  Schema.makeFilter(
    (href) =>
      (/^https?:\/\/[^\s/]+/i.test(href) && !/\s/.test(href) && URL.canParse(href)) ||
      "Expected an absolute HTTP(S) resource URL",
  ),
).pipe(Schema.brand("ResourceUrl"));

const Resource = strictStruct({
  label: Text,
  href: ResourceUrl,
});

const Catalog = Schema.Struct({
  order: Schema.Natural,
  slugs: Schema.NonEmptyArray(TechnologySlug),
  role: Text,
});

const Technology = strictStruct({
  name: Text,
  target: Schema.optional(Text),
  role: Text,
  resources: Schema.NonEmptyArray(Resource),
  catalog: Schema.optional(Catalog),
});

export const decodeTechnology = Schema.decodeUnknownSync(Technology);

export type TechnologyEntry = {
  readonly id: typeof TechnologySlug.Type;
  readonly body: string;
  readonly data: typeof Technology.Type;
};

export const requireTechnology = (
  technologies: ReadonlyArray<TechnologyEntry>,
  slug: typeof TechnologySlug.Type,
  source: string,
) => {
  const technology = technologies.find(({ id }) => id === slug);
  if (!technology) {
    throw new Error(`Unknown technology referenced by ${source}: ${slug}`);
  }
  return technology;
};
