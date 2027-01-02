export type CheckLinks = {
  group: string;
  full: string;
  person: (personId: string) => string;
  rememberPath: string | null;
  savedId: string | null;
};

export const TOKEN_CHECK_PATH = "/meal/check";

export const savedCheckLinks = (id: string): CheckLinks => ({
  group: `/c/${id}`,
  full: `/c/${id}?all=1`,
  person: (personId) => `/c/${id}/${personId}`,
  rememberPath: `/c/${id}`,
  savedId: id,
});

export const tokenCheckLinks = (token: string): CheckLinks => ({
  group: `${TOKEN_CHECK_PATH}?d=${token}`,
  full: `${TOKEN_CHECK_PATH}?d=${token}`,
  person: (personId) => `${TOKEN_CHECK_PATH}?d=${token}&p=${personId}`,
  rememberPath: null,
  savedId: null,
});
