import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  console.log(`API Request: ${method} ${url}`, data);
  
  try {
    // Ensure we're sending the current user's authentication in the headers
    const userData = localStorage.getItem('exaimen_user');
    let authHeaders = {};
    
    if (userData) {
      try {
        const user = JSON.parse(userData);
        // Add user ID as a query parameter for better authentication
        if (user && user.id && !url.includes('userId=')) {
          url = url.includes('?') 
            ? `${url}&userId=${user.id}` 
            : `${url}?userId=${user.id}`;
        }
        
        // Parse URL parameters more accurately
        const urlObj = new URL(url, window.location.origin);
        const searchParams = urlObj.searchParams;
        
        // Log the parameters for debugging
        console.log("API isteği parametreleri:", {
          userId: user?.id,
          topicId: searchParams.get('topicId'),
          includeChildTopics: searchParams.get('includeChildTopics') === 'true'
        });
      } catch (e) {
        console.error("Failed to parse user data from localStorage", e);
      }
    }
    
    const res = await fetch(url, {
      method,
      headers: {
        ...(data ? { "Content-Type": "application/json" } : {}),
        ...authHeaders
      },
      body: data ? JSON.stringify(data) : undefined,
      credentials: "include",
    });
    
    console.log(`API Response: ${method} ${url}`, {
      status: res.status,
      statusText: res.statusText,
      // Headers logging simplified to avoid iterator issues
      contentType: res.headers.get('content-type'),
    });
    
    // Profil resmi yükleme gibi HTML yanıt dönen API'lar için kontrol
    // 200-299 arası durum kodları başarılı sayılır
    if (res.status >= 200 && res.status < 300) {
      return res;
    } else {
      // Hata durumunda normal hata işleme
      await throwIfResNotOk(res);
      return res;
    }
  } catch (error) {
    console.error(`API Error: ${method} ${url}`, error);
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    let url = queryKey[0] as string;
    
    // Eğer queryKey bir obje içeriyorsa, URL'ye query parametrelerini ekle
    if (queryKey.length > 1 && typeof queryKey[1] === 'object') {
      const params = queryKey[1] as Record<string, any>;
      const searchParams = new URLSearchParams();
      
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          searchParams.append(key, String(value));
        }
      });
      
      const queryString = searchParams.toString();
      if (queryString) {
        url = url.includes('?') ? `${url}&${queryString}` : `${url}?${queryString}`;
      }
    }
    
    console.log(`Query Request: GET ${url}`);
    
    try {
      const res = await fetch(url, {
        credentials: "include",
      });
      
      console.log(`Query Response: GET ${url}`, {
        status: res.status,
        statusText: res.statusText,
        // Headers logging simplified to avoid iterator issues
        contentType: res.headers.get('content-type'),
      });
      
      if (unauthorizedBehavior === "returnNull" && res.status === 401) {
        console.log(`Unauthorized (401) with returnNull behavior for ${url}`);
        return null;
      }
      
      await throwIfResNotOk(res);
      const data = await res.json();
      console.log(`Query Data: GET ${url}`, data);
      return data;
    } catch (error) {
      console.error(`Query Error: GET ${url}`, error);
      throw error;
    }
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
