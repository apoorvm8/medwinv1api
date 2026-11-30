/** Laravel's CSRF token, from the meta tag in resources/views/customer/app.blade.php. */
export function csrfToken(): string {
  return document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content ?? ''
}
