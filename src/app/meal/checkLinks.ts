export type CheckLinks = {
  whole: string;
  person: (personId: string) => string;
};

export const TOKEN_CHECK_PATH = "/meal/check";

export const savedCheckLinks = (id: string): CheckLinks => ({
  whole: `/c/${id}`,
  person: (personId) => `/c/${id}/${personId}`,
});

export const tokenCheckLinks = (token: string): CheckLinks => ({
  whole: `${TOKEN_CHECK_PATH}?d=${token}`,
  person: (personId) => `${TOKEN_CHECK_PATH}?d=${token}&p=${personId}`,
});
