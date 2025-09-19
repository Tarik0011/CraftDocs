import { getDocumentContent } from "@/lib/doc";
import Link from "next/link";
import Tag from "./Tag";

const ContentDisplay = async ({ id }) => {
  if (!id) {
    return <p className="text-red-500">Error: No document ID provided.</p>;
  }

  let documentContent;

  try {
    documentContent = await getDocumentContent(id);
  } catch (error) {
    console.error(`Error loading document [${id}]:`, error);
    return (
      <div className="text-red-500">
        <h1>404 - Document Not Found</h1>
        <p>We couldn’t find the document you were looking for.</p>
      </div>
    );
  }

  const { title, date, author, category, tags, contentHtml } = documentContent;

  return (
    <article className="prose dark:prose-invert">
      <h1>{title}</h1>

      <div className="text-sm text-gray-500 dark:text-gray-400">
        <span>Published on: {date}</span> by{" "}
        <Link href={`/authors/${author}`} className="text-emerald-600 hover:underline">
          {author}
        </Link>{" "}
        under the{" "}
        <Link href={`/categories/${category}`} className="text-emerald-600 hover:underline">
          {category}
        </Link>{" "}
        category.
      </div>

      {tags?.length > 0 && (
        <div className="my-4 flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Tag key={tag} tag={tag} />
          ))}
        </div>
      )}

      <div
        className="lead"
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />
    </article>
  );
};

export default ContentDisplay;
