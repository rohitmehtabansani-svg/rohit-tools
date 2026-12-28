-- Tighten record_service_usage so anonymous users cannot inflate usage counts
revoke execute on function public.record_service_usage(text) from anon;
grant execute on function public.record_service_usage(text) to authenticated;
