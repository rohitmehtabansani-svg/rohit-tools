-- ROHIT TOOLS — Storage Bucket & Strict Per-User Policies
-- Private bucket `project-assets` with 5 MB limit and image MIME allow-list.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-assets',
  'project-assets',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Users can SELECT only their own files (folder prefix = auth.uid())
create policy "project_assets_select_own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin((select auth.uid()))
    )
  );

-- Users can INSERT only into their own folder prefix
create policy "project_assets_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Users can UPDATE (required for upsert) only within their own folder prefix
create policy "project_assets_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'project-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Users can DELETE only their own files
create policy "project_assets_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'project-assets'
    and (
      (storage.foldername(name))[1] = (select auth.uid())::text
      or private.is_admin((select auth.uid()))
    )
  );
