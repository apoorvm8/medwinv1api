<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<template>
  <footer
    class="flex flex-col gap-1 border-t px-4 py-4 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-6"
  >
    <p>
      For any queries, contact Mr. Shrawan Jaiswal:
      <a href="tel:+919212705931" class="font-medium text-foreground hover:underline">
        +91 92127 05931
      </a>
    </p>
    <p>Copyright © {{ year }} Medwin - Customer Dashboard. All rights reserved. · Version 1.0.0</p>
  </footer>
</template>
