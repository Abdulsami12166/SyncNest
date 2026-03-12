export type User = {
  id: string;
  name: string;
  email: string;
};

export type DriveFile = {
  _id: string;
  originalName: string;
  displayName: string;
  publicId: string;
  secureUrl: string;
  resourceType: string;
  bytes: number;
  format: string;
  createdAt: string;
  updatedAt: string;
};

export type AuthPayload = {
  token: string;
  user: User;
  message: string;
};
