function useRouter() {
  return {
    refresh: () => console.debug("refresh"),
    push: () => console.debug("push"),
    replace: () => console.debug("replace"),
    prefetch: () => console.debug("prefetch"),
    back: () => console.debug("back"),
    forward: () => console.debug("forward"),
  };
}

function useParams() {
  return {
    companyId: "1",
  };
}

function usePathname() {
  return "/d/1/employee";
}

function useSearchParams() {
  return {
    get: () => undefined,
    has: () => false,
    getAll: () => undefined,
  };
}

function redirect() {
  throw new Error("Redirect");
}

function forbidden() {
  throw new Error("Forbidden");
}

function notFound() {
  throw new Error("Not Found");
}

export {
  useRouter,
  useParams,
  usePathname,
  useSearchParams,
  redirect,
  forbidden,
  notFound,
};
