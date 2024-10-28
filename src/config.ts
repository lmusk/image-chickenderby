export const config = {
  DEFAULT_IMAGE_SIZE: process.env.DEFAULT_IMAGE_SIZE ? Number(process.env.DEFAULT_IMAGE_SIZE) : 848,
  MAX_IMAGE_SIZE: process.env.MAX_IMAGE_SIZE ? Number(process.env.MAX_IMAGE_SIZE) : 1024,
  PORT: process.env.PORT || 4000,
  SPINE_VERSION: 113,
  SERVER_GIT_JSON: 'serverGit.json',
};
