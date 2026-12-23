import { useEffect, useState } from "react";
import api from "./axios";

const cache = new Map();
const pending = new Map();
api.interceptors.response.use(response => {
  if (response.config.method !== "get" && response.config.url.startsWith("/products")) {
    cache.clear();
    pending.clear();
  }
  return response;
});

function fetchPage(key) {
  if (!pending.has(key)) {
    const request = api.get(key).then(({data}) => {
      if (pending.get(key) === request) {
        if (cache.size >= 32) cache.delete(cache.keys().next().value);
        cache.set(key, {...data, time: Date.now()});
      }
      return data;
    }).finally(() => {
      if (pending.get(key) === request) pending.delete(key);
    });
    pending.set(key, request);
  }
  return pending.get(key);
}

export function useProducts(params) {
  const key = "/products?" + new URLSearchParams({limit:8, ...params});
  const [result, setResult] = useState(null);
  const cached = cache.get(key);
  const data = result?.key === key ? result : cached;
  useEffect(() => {
    let active = true;
    const entry = cache.get(key);
    if (!entry || Date.now() - entry.time > 15000) {
      fetchPage(key).then(page => {
        if (active) setResult({...page,key});
      }).catch(() => {
        if (active) setResult({...entry,key,error:true});
      });
    } else setResult({...entry,key});
    return () => { active = false; };
  }, [key]);
  return {products:data?.products || [], totalPages:data?.totalPages || 1, loading:!data, error:data?.error};
}

export function thumbnail(url) {
  return url.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/, "$1f_auto,q_auto,w_640,c_limit/");
}
