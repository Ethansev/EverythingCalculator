export type CheckLinks = {
  group: string;
  full: string;
  person: (personId: string, inviteToken?: string) => string;
  rememberPath: string | null;
};

export const TOKEN_CHECK_PATH = "/meal/check";

export const savedCheckLinks = (id: string): CheckLinks => ({
  group: `/c/${id}`,
  full: `/c/${id}?all=1`,
  person: (personId, inviteToken) =>
    inviteToken === undefined ? `/c/${id}/${personId}` : `/c/${id}/${personId}?f=${inviteToken}`,
  rememberPath: `/c/${id}`,
});

export const tokenCheckLinks = (token: string): CheckLinks => ({
  group: `${TOKEN_CHECK_PATH}?d=${token}`,
  full: `${TOKEN_CHECK_PATH}?d=${token}`,
  person: (personId) => `${TOKEN_CHECK_PATH}?d=${token}&p=${personId}`,
  rememberPath: null,
});
