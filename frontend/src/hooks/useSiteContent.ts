import { useQuery } from '@tanstack/react-query';
import { siteContentQuery } from '@/api/content/queries';

/** Marketing chrome + home page content, served from the content API. */
export function useSiteContent() {
  return useQuery(siteContentQuery);
}
