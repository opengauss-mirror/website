---
title: 'openGauss Lifecycle | Download'
---

<script setup>
import {  OBreadcrumb, OBreadcrumbItem } from '@opensig/opendesign';


import ImgLifeCycle from '~@/assets/category/download/life-cycle-en.png';

</script>

<div class='download-life-cycle'>
<ClientOnly>
 <OBreadcrumb class="app-breadcrumb">
    <OBreadcrumbItem>
      <a :href="`/en/download/`"> Download </a>
    </OBreadcrumbItem> 
    <OBreadcrumbItem> Lifecycle </OBreadcrumbItem>
  </OBreadcrumb>
</ClientOnly>

<div class="life-cycle-content">

# openGauss Release Lifecycle Guidelines

- LTS version: a large-scale rollout version released every 2 years, with 3 years of community support, followed by additional maintenance support by oGSPs.

- RCx: a collaborative testing version released every 6 months, with 6 months of community support.

The planned and developed features in RCx will be incorporated into the corresponding LTS version.

<img :src="ImgLifeCycle" alt="life-cycle" />

Maintenance Support: CVEs, bug fixes, and minor new features.

Extend Support: Major and critical CVEs and bug fixes.

End-of-Life Notice: 3 months' advance notice via email and community bulletins before a release reaches EOL.

</div>

</div>
