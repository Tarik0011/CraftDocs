import React from 'react';
import ContentDisplay from '@/components/ContentDisplay';
import { getDocuments } from '@/lib/doc';
import { getDocumentBytag } from '@/utils/doc-util';

const page = async ({ params }) => {
  // Destructure the tag name from the params object
  const { name } =await  params; 

  // Fetch documents based on the tag (name)
  const docs = getDocuments(); // Assuming getDocuments() returns a list of all documents
  const filteredDocs = getDocumentBytag(docs, name); // Filter documents by the tag
  
  return (
    <ContentDisplay id={filteredDocs[0].id} />
  );
}

export default page;
