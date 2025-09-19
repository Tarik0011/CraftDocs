import ContentDisplay from "@/components/ContentDisplay";

const ContentPage = async ({ params }) => {
  const { subcontentId } = await params;

  return <ContentDisplay id={subcontentId} />;
};

export default ContentPage;
