export type FileType =
  | 'pdf'
  | 'ppt'
  | 'doc'
  | 'xls'
  | 'image'
  | 'video'
  | 'zip'
  | 'analytics'
  | 'folder'
  | 'other';

export interface IBrandDocument {
  id: string;
  name: string;
  fileType: FileType;
  sizeBytes?: number;
  modified: string;
  url: string;
}

export interface IDocumentCategory {
  kind: 'documents';
  id: string;
  label: string;
  description?: string;
  documents: IBrandDocument[];
}

export interface ILinkCategory {
  kind: 'link';
  id: string;
  label: string;
  description?: string;
  url: string;
}

export type IBrandCategory = IDocumentCategory | ILinkCategory;

export interface IBrand {
  id: string;
  name: string;
  logoUrl: string;
  categories: IBrandCategory[];
}
