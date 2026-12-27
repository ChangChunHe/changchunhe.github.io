---
layout: archive
title: "站点地图"
permalink: /sitemap/
author_profile: true
---

{% include base_path %}

本站所有日志与页面列表。如需 XML 版本（供搜索引擎抓取），请访问 [sitemap.xml]({{ base_path }}/sitemap.xml)。

<h2>页面</h2>
{% for post in site.pages %}
  {% include archive-single.html %}
{% endfor %}

<h2>日志</h2>
{% for post in site.posts %}
  {% include archive-single.html %}
{% endfor %}

{% capture written_label %}'None'{% endcapture %}

{% for collection in site.collections %}
{% unless collection.output == false or collection.label == "posts" %}
  {% capture label %}{{ collection.label }}{% endcapture %}
  {% if label != written_label %}
  {% assign label_zh = label %}
  {% if label == "publications" %}{% assign label_zh = "论文发表" %}{% endif %}
  {% if label == "research" %}{% assign label_zh = "研究方向" %}{% endif %}
  {% if label == "teaching" %}{% assign label_zh = "教学课程" %}{% endif %}
  <h2>{{ label_zh }}</h2>
  {% capture written_label %}{{ label }}{% endcapture %}
  {% endif %}
{% endunless %}
{% for post in collection.docs %}
  {% unless collection.output == false or collection.label == "posts" %}
  {% include archive-single.html %}
  {% endunless %}
{% endfor %}
{% endfor %}
