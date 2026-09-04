import { TransactionStatus, ExecutionResult } from "https://esm.sh/genlayer-js@1.1.8/types";
import {
  headerState, readClient, short, toast, escapeHtml, escapeAttr, sleep,
  getHistory, rememberDeal, mergeRemoteDeal, getActiveDealsForAccount, connectWallet, timeAgo, refreshBalance,
} from "./header.js";

/* ---------------------------------------------------------------------
   Contract source, embedded so "Create an escrow" can deploy a fresh
   instance directly from the browser. This must stay byte-identical
   to evidence_escrow.py — the deployed bytecode is only as trustworthy
   as this string.
--------------------------------------------------------------------- */
const CONTRACT_SOURCE = atob("IyB2MC4yLjE2CiMgeyAiRGVwZW5kcyI6ICJweS1nZW5sYXllcjoxamI0NWFhOHluaDJhOWM5eG4zYjdxcWg4c201cTkzaHdmcDdqcW13c2ZoaDhqcHowOWg2IiB9CgoiIiIKRXZpZGVuY2VFc2Nyb3cKQSB0d28tcGFydHkgZXNjcm93IHRoYXQgYSBkZXRlcm1pbmlzdGljIHNtYXJ0IGNvbnRyYWN0IGNhbid0IGZ1bGx5CmltcGxlbWVudCwgYmVjYXVzZSByZWxlYXNpbmcgdGhlIGZ1bmRzIGRlcGVuZHMgb24gd2hldGhlciBldmlkZW5jZQpzaG93cyB0aGUgYWdyZWVkIHRlcm1zIHdlcmUgbWV0LiBUaGF0J3MgYSBqdWRnbWVudCBjYWxsLCBub3QgYSBmaXhlZApjaGVjay4KCkZsb3c6CiAgMS4gUGF5ZXIgZGVwbG95cyB0aGUgY29udHJhY3Qgd2l0aCB0aGUgcGF5ZWUncyBhZGRyZXNzIGFuZCB0aGUgdGVybXMsCiAgICAgd3JpdHRlbiBpbiBwbGFpbiBsYW5ndWFnZS4gVGhlIGRlYWwgc3RhcnRzIGluIEF3YWl0aW5nQWNjZXB0YW5jZS4KICAxYi4gVGhlIG5hbWVkIHBheWVlIGNhbGxzIGFjY2VwdF9kZWFsKCkgdG8gYWdyZWUgdG8gdGhlIHRlcm1zLCBtb3ZpbmcKICAgICB0aGUgZGVhbCB0byBBd2FpdGluZ0Z1bmRpbmcuIFRoaXMgbWFrZXMgc3VyZSBub2JvZHkgaXMgYm91bmQgdG8gYW4KICAgICBhZ3JlZW1lbnQgdGhleSBuZXZlciBhY3R1YWxseSBzYXcgYW5kIGFncmVlZCB0by4KICAyLiBQYXllciBjYWxscyBmdW5kKCkgdG8gZGVwb3NpdCB0aGUgZXNjcm93ZWQgYW1vdW50LgogIDNhLiBIYXBweSBwYXRoOiBwYXllciBjYWxscyBjb25maXJtX2NvbXBsZXRlKCkgYW5kIHRoZSBmdWxsIGJhbGFuY2UKICAgICAgZ29lcyB0byB0aGUgcGF5ZWUuIE5vIEFJIGludm9sdmVkLgogIDNiLiBEaXNwdXRlIHBhdGg6IGVpdGhlciBzaWRlIGNhbGxzIHN1Ym1pdF9ldmlkZW5jZSgpIHdpdGggdGhlaXIKICAgICAgYWNjb3VudCBvZiB3aGF0IGhhcHBlbmVkLCBvcHRpb25hbGx5IGluY2x1ZGluZyBhIFVSTCAoYSBkZWxpdmVyeQogICAgICBwYWdlLCBhIGxpdmUgcHJldmlldywgYSBtZXJnZWQgUFIpIGZvciB0aGUgY29udHJhY3QgdG8gZmV0Y2ggYXMKICAgICAgc3VwcG9ydGluZyBldmlkZW5jZS4gRWFjaCBzaWRlIGdldHMgZXhhY3RseSBvbmUgc3VibWlzc2lvbiwgd2hpY2gKICAgICAgbG9ja3Mgb25jZSBtYWRlLCBzbyBub2JvZHkgY2FuIHJld3JpdGUgdGhlaXIgYWNjb3VudCBhZnRlciBzZWVpbmcKICAgICAgdGhlIG90aGVyIHNpZGUncy4gT25jZSBib3RoIHNpZGVzIGhhdmUgc3VibWl0dGVkLCBlaXRoZXIgY2FuIGNhbGwKICAgICAgcmVzb2x2ZV9kaXNwdXRlKCkgcmlnaHQgYXdheS4gSWYgb25seSBvbmUgc2lkZSByZXNwb25kcywKICAgICAgcmVzb2x2ZV9kaXNwdXRlKCkgd2FpdHMgb3V0IGEgMjQtaG91ciByZXNwb25zZSB3aW5kb3cgYmVmb3JlIGl0CiAgICAgIGNhbiBwcm9jZWVkIG9uIHRoYXQgb25lIHNpZGUncyBldmlkZW5jZSBhbG9uZSwgc28gbmVpdGhlciBwYXJ0eQogICAgICBjYW4gZm9yY2UgYSBydWxpbmcgYmVmb3JlIHRoZSBvdGhlciBoYXMgaGFkIGEgcmVhbCBjaGFuY2UgdG8KICAgICAgYW5zd2VyLCBhbmQgdGhlIGNhc2Ugc3RpbGwgaXNuJ3Qgc3R1Y2sgZm9yZXZlciBpZiBzb21lb25lIG5ldmVyCiAgICAgIHJlc3BvbmRzIGF0IGFsbC4gSWYgYSBzdWJtaXR0ZWQgbGluayBjYW4ndCBiZSBmZXRjaGVkIGF0CiAgICAgIHJlc29sdXRpb24gdGltZSwgaXQgZGVncmFkZXMgdG8gYSBjbGVhciBub3RlIGZvciB0aGUgYXJiaXRyYXRvcgogICAgICByYXRoZXIgdGhhbiBibG9ja2luZyB0aGUgcmVzb2x1dGlvbi4KICAzYy4gQ2FuY2VsIHBhdGg6IHBheWVyIGNhbGxzIGNhbmNlbF9kZWFsKCkgdG8gY2FsbCBvZmYgYSBkZWFsIHRoYXQKICAgICAgd2FzIGNyZWF0ZWQgYnkgbWlzdGFrZSwgb3Igd2hlcmUgYm90aCBzaWRlcyBhZ3JlZWQgdG8gc29ydAogICAgICB0aGluZ3Mgb3V0IGVsc2V3aGVyZS4gQXZhaWxhYmxlIGFueSB0aW1lIGJlZm9yZSB0aGUgcGF5ZWUgaGFzCiAgICAgIHN1Ym1pdHRlZCBldmlkZW5jZSwgZnVuZGVkIG9yIG5vdDsgYSBmdWxsIHJlZnVuZCBnb2VzIG91dCBpZiBpdAogICAgICB3YXMgZnVuZGVkLiBPbmNlIHRoZSBwYXllZSBoYXMgYWN0dWFsbHkgcmVzcG9uZGVkIHRvIGEgZGlzcHV0ZQogICAgICB3aXRoIHRoZWlyIG93biBhY2NvdW50LCB0aGlzIGNsb3NlcyBmb3IgZ29vZCwgc2luY2UgdGhlIHBheWVlCiAgICAgIGhhcyBhIHJlYWwgY2xhaW0gaW4gcGxheSBieSB0aGVuLCBhbmQgbGV0dGluZyB0aGUgcGF5ZXIgbWFrZSBpdAogICAgICBkaXNhcHBlYXIgdW5pbGF0ZXJhbGx5IHdvdWxkIGRlZmVhdCB0aGUgd2hvbGUgcG9pbnQgb2YgdGhlCiAgICAgIGRpc3B1dGUgcGF0aC4KCkRlc2lnbiBub3RlIG9uIHdoeSByZXNvbHV0aW9uIHJ1bnMgYXMgb25lIGNvbWJpbmVkIHByb21wdCByYXRoZXIgdGhhbgphIHBlci1zb3VyY2UtdGhlbi1hZ2dyZWdhdGUgcGlwZWxpbmU6IHRoaXMgaXMgYWR2ZXJzYXJpYWwgdHdvLXBhcnR5CmFyYml0cmF0aW9uLCBub3QgbXVsdGktc291cmNlIHJlY29uY2lsaWF0aW9uLiBBbiBhcmJpdHJhdG9yIG5lZWRzIHRvCndlaWdoIGJvdGggc2lkZXMnIGFyZ3VtZW50cyBhZ2FpbnN0IGVhY2ggb3RoZXIgaW4gb25lIHBhc3M7IGp1ZGdpbmcKZWFjaCBzaWRlIGluIGlzb2xhdGlvbiBmaXJzdCBhbmQgY29tYmluaW5nIHRoZSB2ZXJkaWN0cyBhZnRlcndhcmQKd291bGQgdGhyb3cgYXdheSB0aGUgY29tcGFyaXNvbiB0aGF0IGFjdHVhbGx5IG1ha2VzIGEgcnVsaW5nIGZhaXIuCiIiIgoKZnJvbSBnZW5sYXllciBpbXBvcnQgKgoKaW1wb3J0IGRhdGV0aW1lCmltcG9ydCBqc29uCmltcG9ydCByZQppbXBvcnQgdHlwaW5nCgpSRVNQT05TRV9XSU5ET1dfU0VDT05EUyA9IDI0ICogNjAgKiA2MAoKCiMgZ2wuZ2V0X2NvbnRyYWN0X2F0KGFkZHIpLmVtaXRfdHJhbnNmZXIoLi4uKSB0ZWNobmljYWxseSB3b3JrcyBhbmQgaXMKIyB3aGF0IHRoaXMgZmlsZSB1c2VkIG9yaWdpbmFsbHksIGJ1dCBvbiBCcmFkYnVyeSB0aGUgYWN0dWFsIGJhbGFuY2UKIyBtb3ZlIGNhbiBzaXQgdW5jb25maXJtZWQgZm9yIGhvdXJzIGFmdGVyIHRoZSB0cmFuc2FjdGlvbiBpdHNlbGYgc2hvd3MKIyBmaW5hbGl6ZWQgLS0gd2F0Y2hlZCBpdCBoYXBwZW4gdHdpY2UsIG9uIHR3byBzZXBhcmF0ZSByZWZ1bmRzLCB3YWl0ZWQKIyBlYWNoIG9uZSBvdXQgZnVsbHkgYmVmb3JlIHJ1bGluZyBpdCBhIHJlYWwgcHJvYmxlbSBhbmQgbm90IGp1c3QgYQojIHNsb3cgbmV0d29yay4gU2VuZGluZyB0aHJvdWdoIGEgZGVjbGFyZWQgZXZtIGludGVyZmFjZSBpbnN0ZWFkIGhhcwojIGJlZW4gcmVsaWFibGUgaW4gdGVzdGluZyBzaW5jZS4gRW1wdHkgVmlldy9Xcml0ZSBiZWNhdXNlIGEgd2FsbGV0CiMgaGFzIG5vIGNvbnRyYWN0IG1ldGhvZHMgb2YgaXRzIG93bjsgdGhpcyBpcyBvbmx5IGV2ZXIgdXNlZCB0byBtb3ZlCiMgdmFsdWUsIG5ldmVyIHRvIGNhbGwgYW55dGhpbmcuCkBnbC5ldm0uY29udHJhY3RfaW50ZXJmYWNlCmNsYXNzIF9SZWNpcGllbnQ6CiAgICBjbGFzcyBWaWV3OgogICAgICAgIHBhc3MKCiAgICBjbGFzcyBXcml0ZToKICAgICAgICBwYXNzCgoKZGVmIF9wYXJzZV9kYXRldGltZShyYXc6IHN0cikgLT4gZGF0ZXRpbWUuZGF0ZXRpbWU6CiAgICAiIiJHZW5WTSByZXBvcnRzIHRyYW5zYWN0aW9uIHRpbWUgYXMgYW4gSVNPIDg2MDEgc3RyaW5nIGVuZGluZyBpbgogICAgJ1onOyBzd2FwIHRoYXQgZm9yIGFuIGV4cGxpY2l0IFVUQyBvZmZzZXQgc28gZnJvbWlzb2Zvcm1hdCBwYXJzZXMKICAgIGl0IHRoZSBzYW1lIHdheSBhY3Jvc3MgUHl0aG9uIHZlcnNpb25zLiIiIgogICAgcmV0dXJuIGRhdGV0aW1lLmRhdGV0aW1lLmZyb21pc29mb3JtYXQocmF3LnJlcGxhY2UoIloiLCAiKzAwOjAwIikpCgoKY2xhc3MgRXZpZGVuY2VFc2Nyb3coZ2wuQ29udHJhY3QpOgogICAgcGF5ZXI6IEFkZHJlc3MKICAgIHBheWVlOiBBZGRyZXNzCiAgICB0ZXJtczogc3RyCiAgICBzdGF0dXM6IHN0cgogICAgcGF5ZWVfYWNjZXB0ZWQ6IGJvb2wKICAgIHBheWVyX2V2aWRlbmNlOiBzdHIKICAgIHBheWVyX2V2aWRlbmNlX3VybDogc3RyCiAgICBwYXllZV9ldmlkZW5jZTogc3RyCiAgICBwYXllZV9ldmlkZW5jZV91cmw6IHN0cgogICAgcGF5ZXJfZXZpZGVuY2VfbG9ja2VkOiBib29sCiAgICBwYXllZV9ldmlkZW5jZV9sb2NrZWQ6IGJvb2wKICAgIHBheWVyX3JlZnVuZF9wZXJjZW50OiB1MjU2CiAgICBydWxpbmdfcmVhc29uaW5nOiBzdHIKICAgIGRpc3B1dGVfb3BlbmVkX2F0OiBzdHIKCiAgICBkZWYgX19pbml0X18oc2VsZiwgcGF5ZWU6IHN0ciwgdGVybXM6IHN0cik6CiAgICAgICAgIiIiCiAgICAgICAgVGhlIGRlcGxveWVyIGJlY29tZXMgdGhlIHBheWVyLiBgcGF5ZWVgIGlzIHRoZSBhZGRyZXNzIHRoYXQKICAgICAgICBzaG91bGQgYmUgcGFpZCBvbmNlIHRoZSB0ZXJtcyBhcmUgc2F0aXNmaWVkLiBgdGVybXNgIGlzIGEKICAgICAgICBwbGFpbi1sYW5ndWFnZSBkZXNjcmlwdGlvbiBvZiB3aGF0IGNvdW50cyBhcyBjb21wbGV0aW9uLgoKICAgICAgICBUaGUgZGVhbCBzdGFydHMgaW4gQXdhaXRpbmdBY2NlcHRhbmNlOiB0aGUgcGF5ZWUgaGFzIHRvCiAgICAgICAgZXhwbGljaXRseSBhY2NlcHQgdGhlc2UgdGVybXMgYmVmb3JlIHRoZSBwYXllciBjYW4gZnVuZCBpdCwgc28KICAgICAgICBub2JvZHkgZW5kcyB1cCBib3VuZCB0byBhbiBhZ3JlZW1lbnQgdGhleSBuZXZlciBhZ3JlZWQgdG8uCiAgICAgICAgIiIiCiAgICAgICAgc2VsZi5wYXllciA9IGdsLm1lc3NhZ2Uuc2VuZGVyX2FkZHJlc3MKICAgICAgICBzZWxmLnBheWVlID0gQWRkcmVzcyhwYXllZSkKICAgICAgICBzZWxmLnRlcm1zID0gdGVybXMKICAgICAgICBzZWxmLnN0YXR1cyA9ICJBd2FpdGluZ0FjY2VwdGFuY2UiCiAgICAgICAgc2VsZi5wYXllZV9hY2NlcHRlZCA9IEZhbHNlCiAgICAgICAgc2VsZi5wYXllcl9ldmlkZW5jZSA9ICIiCiAgICAgICAgc2VsZi5wYXllcl9ldmlkZW5jZV91cmwgPSAiIgogICAgICAgIHNlbGYucGF5ZWVfZXZpZGVuY2UgPSAiIgogICAgICAgIHNlbGYucGF5ZWVfZXZpZGVuY2VfdXJsID0gIiIKICAgICAgICBzZWxmLnBheWVyX2V2aWRlbmNlX2xvY2tlZCA9IEZhbHNlCiAgICAgICAgc2VsZi5wYXllZV9ldmlkZW5jZV9sb2NrZWQgPSBGYWxzZQogICAgICAgIHNlbGYucGF5ZXJfcmVmdW5kX3BlcmNlbnQgPSB1MjU2KDApCiAgICAgICAgc2VsZi5ydWxpbmdfcmVhc29uaW5nID0gIiIKICAgICAgICBzZWxmLmRpc3B1dGVfb3BlbmVkX2F0ID0gIiIKCiAgICBAZ2wucHVibGljLndyaXRlCiAgICBkZWYgYWNjZXB0X2RlYWwoc2VsZikgLT4gTm9uZToKICAgICAgICAiIiIKICAgICAgICBUaGUgbmFtZWQgcGF5ZWUgYWNjZXB0cyB0aGUgdGVybXMsIG1vdmluZyB0aGUgZGVhbCBmcm9tCiAgICAgICAgQXdhaXRpbmdBY2NlcHRhbmNlIHRvIEF3YWl0aW5nRnVuZGluZyBzbyB0aGUgcGF5ZXIgY2FuIGZ1bmQgaXQuCiAgICAgICAgT25seSB0aGUgcGF5ZWUgY2FuIGNhbGwgdGhpcywgYW5kIG9ubHkgb25jZSwgd2hpbGUgdGhlIGRlYWwgaXMKICAgICAgICBzdGlsbCBhd2FpdGluZyBhY2NlcHRhbmNlLgogICAgICAgICIiIgogICAgICAgIGlmIGdsLm1lc3NhZ2Uuc2VuZGVyX2FkZHJlc3MgIT0gc2VsZi5wYXllZToKICAgICAgICAgICAgcmFpc2UgZ2wudm0uVXNlckVycm9yKCJPbmx5IHRoZSBuYW1lZCBwYXllZSBjYW4gYWNjZXB0IHRoaXMgZGVhbCIpCiAgICAgICAgaWYgc2VsZi5zdGF0dXMgIT0gIkF3YWl0aW5nQWNjZXB0YW5jZSI6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcihmIkNhbm5vdCBhY2NlcHQgd2hpbGUgc3RhdHVzIGlzIHtzZWxmLnN0YXR1c30iKQogICAgICAgIHNlbGYucGF5ZWVfYWNjZXB0ZWQgPSBUcnVlCiAgICAgICAgc2VsZi5zdGF0dXMgPSAiQXdhaXRpbmdGdW5kaW5nIgoKICAgIEBnbC5wdWJsaWMud3JpdGUucGF5YWJsZQogICAgZGVmIGZ1bmQoc2VsZikgLT4gTm9uZToKICAgICAgICAiIiJQYXllciBkZXBvc2l0cyB0aGUgZXNjcm93ZWQgYW1vdW50LiBDYWxsYWJsZSBvbmNlLiIiIgogICAgICAgIGlmIGdsLm1lc3NhZ2Uuc2VuZGVyX2FkZHJlc3MgIT0gc2VsZi5wYXllcjoKICAgICAgICAgICAgcmFpc2UgZ2wudm0uVXNlckVycm9yKCJPbmx5IHRoZSBwYXllciBjYW4gZnVuZCB0aGlzIGVzY3JvdyIpCiAgICAgICAgaWYgc2VsZi5zdGF0dXMgIT0gIkF3YWl0aW5nRnVuZGluZyI6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcihmIkNhbm5vdCBmdW5kIHdoaWxlIHN0YXR1cyBpcyB7c2VsZi5zdGF0dXN9IikKICAgICAgICBpZiBnbC5tZXNzYWdlLnZhbHVlID09IHUyNTYoMCk6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcigiU2VuZCBhIG5vbi16ZXJvIGFtb3VudCB0byBmdW5kIHRoZSBlc2Nyb3ciKQogICAgICAgIHNlbGYuc3RhdHVzID0gIkZ1bmRlZCIKCiAgICBAZ2wucHVibGljLndyaXRlCiAgICBkZWYgY29uZmlybV9jb21wbGV0ZShzZWxmKSAtPiBOb25lOgogICAgICAgICIiIlBheWVyIGlzIHNhdGlzZmllZCwgc28gcmVsZWFzZSB0aGUgZnVsbCBiYWxhbmNlLiBObyBkaXNwdXRlIG5lZWRlZC4iIiIKICAgICAgICBpZiBnbC5tZXNzYWdlLnNlbmRlcl9hZGRyZXNzICE9IHNlbGYucGF5ZXI6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcigiT25seSB0aGUgcGF5ZXIgY2FuIGNvbmZpcm0gY29tcGxldGlvbiIpCiAgICAgICAgaWYgc2VsZi5zdGF0dXMgIT0gIkZ1bmRlZCI6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcihmIkNhbm5vdCBjb25maXJtIHdoaWxlIHN0YXR1cyBpcyB7c2VsZi5zdGF0dXN9IikKICAgICAgICBhbW91bnQgPSBzZWxmLmJhbGFuY2UKICAgICAgICBzZWxmLnN0YXR1cyA9ICJSZWxlYXNlZCIKICAgICAgICBpZiBhbW91bnQgPiB1MjU2KDApOgogICAgICAgICAgICBfUmVjaXBpZW50KHNlbGYucGF5ZWUpLmVtaXRfdHJhbnNmZXIodmFsdWU9YW1vdW50KQoKICAgIEBnbC5wdWJsaWMud3JpdGUKICAgIGRlZiBjYW5jZWxfZGVhbChzZWxmKSAtPiBOb25lOgogICAgICAgICIiIgogICAgICAgIFBheWVyIGNhbGxzIG9mZiB0aGUgZGVhbC4gQWxsb3dlZCBhbnkgdGltZSBiZWZvcmUgdGhlIHBheWVlIGhhcwogICAgICAgIHN1Ym1pdHRlZCBldmlkZW5jZTogdW5mdW5kZWQsIGZ1bmRlZCwgb3IgbWlkLWRpc3B1dGUgd2l0aCBvbmx5CiAgICAgICAgdGhlIHBheWVyIGhhdmluZyBzcG9rZW4gc28gZmFyLiBBIGZ1bGwgcmVmdW5kIGdvZXMgb3V0IGlmIGZ1bmRzCiAgICAgICAgYXJlIGFscmVhZHkgaW4gZXNjcm93LiBPbmNlIHRoZSBwYXllZSBoYXMgcmVzcG9uZGVkIHdpdGggdGhlaXIKICAgICAgICBvd24gZXZpZGVuY2UsIHRoaXMgaXMgbm8gbG9uZ2VyIGF2YWlsYWJsZTsgdGhlIGNhc2UgaGFzIGEgcmVhbAogICAgICAgIGNsYWltIGluIGl0IGF0IHRoYXQgcG9pbnQgYW5kIGhhcyB0byBydW4gaXRzIG5vcm1hbCBjb3Vyc2UsCiAgICAgICAgcmVzb2x2ZV9kaXNwdXRlKCkgb3IgdGhlIHJlc3BvbnNlIHdpbmRvdywgbm90IGEgdW5pbGF0ZXJhbAogICAgICAgIHBheWVyIGV4aXQuCiAgICAgICAgIiIiCiAgICAgICAgaWYgZ2wubWVzc2FnZS5zZW5kZXJfYWRkcmVzcyAhPSBzZWxmLnBheWVyOgogICAgICAgICAgICByYWlzZSBnbC52bS5Vc2VyRXJyb3IoIk9ubHkgdGhlIHBheWVyIGNhbiBjYW5jZWwgdGhpcyBkZWFsIikKICAgICAgICBhbGxvd2VkID0gc2VsZi5zdGF0dXMgaW4gKCJBd2FpdGluZ0FjY2VwdGFuY2UiLCAiQXdhaXRpbmdGdW5kaW5nIiwgIkZ1bmRlZCIpIG9yICgKICAgICAgICAgICAgc2VsZi5zdGF0dXMgPT0gIkRpc3B1dGVkIiBhbmQgbm90IHNlbGYucGF5ZWVfZXZpZGVuY2UKICAgICAgICApCiAgICAgICAgaWYgbm90IGFsbG93ZWQ6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcigKICAgICAgICAgICAgICAgICJDYW5ub3QgY2FuY2VsIG9uY2UgdGhlIHBheWVlIGhhcyBzdWJtaXR0ZWQgZXZpZGVuY2U7ICIKICAgICAgICAgICAgICAgICJ0aGUgY2FzZSBoYXMgdG8gcmVzb2x2ZSBvciByZWFjaCB0aGUgcmVzcG9uc2Ugd2luZG93IGluc3RlYWQiCiAgICAgICAgICAgICkKICAgICAgICBhbW91bnQgPSBzZWxmLmJhbGFuY2UKICAgICAgICBzZWxmLnN0YXR1cyA9ICJDYW5jZWxsZWQiCiAgICAgICAgaWYgYW1vdW50ID4gdTI1NigwKToKICAgICAgICAgICAgX1JlY2lwaWVudChzZWxmLnBheWVyKS5lbWl0X3RyYW5zZmVyKHZhbHVlPWFtb3VudCkKCiAgICBAZ2wucHVibGljLndyaXRlCiAgICBkZWYgc3VibWl0X2V2aWRlbmNlKHNlbGYsIGV2aWRlbmNlOiBzdHIsIGV2aWRlbmNlX3VybDogc3RyID0gIiIpIC0+IE5vbmU6CiAgICAgICAgIiIiCiAgICAgICAgRWl0aGVyIHBhcnR5IHJlY29yZHMgdGhlaXIgc2lkZSBvZiB0aGUgc3RvcnksIHBsdXMgYW4gb3B0aW9uYWwKICAgICAgICBsaW5rIHRoZSBjb250cmFjdCBjYW4gZmV0Y2ggYXMgc3VwcG9ydGluZyBldmlkZW5jZS4gVGhlIGZpcnN0CiAgICAgICAgc3VibWlzc2lvbiBtb3ZlcyB0aGUgY29udHJhY3QgZnJvbSBGdW5kZWQgaW50byBEaXNwdXRlZCBhbmQKICAgICAgICBzdGFydHMgdGhlIDI0LWhvdXIgcmVzcG9uc2Ugd2luZG93LgoKICAgICAgICBFdmlkZW5jZSBpcyBsb2NrZWQgb25jZSBzdWJtaXR0ZWQ6IGEgcGFydHkgZ2V0cyBleGFjdGx5IG9uZQogICAgICAgIHN1Ym1pc3Npb24sIGFuZCBpdCBjYW4ndCBiZSBvdmVyd3JpdHRlbiBhZnRlcndhcmQuIEJvdGggc2lkZXMnCiAgICAgICAgZXZpZGVuY2UgaXMgcmVhZGFibGUgb24tY2hhaW4gdGhlIHdob2xlIHRpbWUsIHNvIHdpdGhvdXQgdGhpcwogICAgICAgIGxvY2sgd2hvZXZlciBzdWJtaXR0ZWQgbGFzdCBjb3VsZCByZXdyaXRlIHRoZWlyIGFjY291bnQgYWZ0ZXIKICAgICAgICBzZWVpbmcgdGhlIG90aGVyIHNpZGUncywgd2hpY2ggd291bGQgbWFrZSB0aGUgcnVsaW5nIHVuZmFpci4KICAgICAgICBPbmUgc3VibWlzc2lvbiBlYWNoLCBmaW5hbC4KICAgICAgICAiIiIKICAgICAgICBzZW5kZXIgPSBnbC5tZXNzYWdlLnNlbmRlcl9hZGRyZXNzCiAgICAgICAgaWYgc2VuZGVyICE9IHNlbGYucGF5ZXIgYW5kIHNlbmRlciAhPSBzZWxmLnBheWVlOgogICAgICAgICAgICByYWlzZSBnbC52bS5Vc2VyRXJyb3IoIk9ubHkgdGhlIHBheWVyIG9yIHBheWVlIGNhbiBzdWJtaXQgZXZpZGVuY2UiKQogICAgICAgIGlmIHNlbGYuc3RhdHVzIG5vdCBpbiAoIkZ1bmRlZCIsICJEaXNwdXRlZCIpOgogICAgICAgICAgICByYWlzZSBnbC52bS5Vc2VyRXJyb3IoZiJDYW5ub3Qgc3VibWl0IGV2aWRlbmNlIHdoaWxlIHN0YXR1cyBpcyB7c2VsZi5zdGF0dXN9IikKCiAgICAgICAgaWYgc2VuZGVyID09IHNlbGYucGF5ZXI6CiAgICAgICAgICAgIGlmIHNlbGYucGF5ZXJfZXZpZGVuY2VfbG9ja2VkOgogICAgICAgICAgICAgICAgcmFpc2UgZ2wudm0uVXNlckVycm9yKAogICAgICAgICAgICAgICAgICAgICJZb3UndmUgYWxyZWFkeSBzdWJtaXR0ZWQgeW91ciBldmlkZW5jZTsgaXQncyBsb2NrZWQgYW5kIGNhbid0IGJlIGNoYW5nZWQiCiAgICAgICAgICAgICAgICApCiAgICAgICAgICAgIHNlbGYucGF5ZXJfZXZpZGVuY2UgPSBldmlkZW5jZQogICAgICAgICAgICBzZWxmLnBheWVyX2V2aWRlbmNlX3VybCA9IGV2aWRlbmNlX3VybAogICAgICAgICAgICBzZWxmLnBheWVyX2V2aWRlbmNlX2xvY2tlZCA9IFRydWUKICAgICAgICBlbHNlOgogICAgICAgICAgICBpZiBzZWxmLnBheWVlX2V2aWRlbmNlX2xvY2tlZDoKICAgICAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcigKICAgICAgICAgICAgICAgICAgICAiWW91J3ZlIGFscmVhZHkgc3VibWl0dGVkIHlvdXIgZXZpZGVuY2U7IGl0J3MgbG9ja2VkIGFuZCBjYW4ndCBiZSBjaGFuZ2VkIgogICAgICAgICAgICAgICAgKQogICAgICAgICAgICBzZWxmLnBheWVlX2V2aWRlbmNlID0gZXZpZGVuY2UKICAgICAgICAgICAgc2VsZi5wYXllZV9ldmlkZW5jZV91cmwgPSBldmlkZW5jZV91cmwKICAgICAgICAgICAgc2VsZi5wYXllZV9ldmlkZW5jZV9sb2NrZWQgPSBUcnVlCgogICAgICAgIGlmIHNlbGYuc3RhdHVzID09ICJGdW5kZWQiOgogICAgICAgICAgICBzZWxmLnN0YXR1cyA9ICJEaXNwdXRlZCIKICAgICAgICAgICAgc2VsZi5kaXNwdXRlX29wZW5lZF9hdCA9IGdsLm1lc3NhZ2VfcmF3WyJkYXRldGltZSJdCgogICAgQGdsLnB1YmxpYy53cml0ZQogICAgZGVmIHJlc29sdmVfZGlzcHV0ZShzZWxmKSAtPiBkaWN0W3N0ciwgdHlwaW5nLkFueV06CiAgICAgICAgIiIiCiAgICAgICAgSGFzIEdlbkxheWVyIHZhbGlkYXRvcnMgcmVhZCB0aGUgdGVybXMsIGJvdGggc2lkZXMnIHdyaXR0ZW4KICAgICAgICBjbGFpbXMsIGFuZCBhbnl0aGluZyBmZXRjaGVkIGZyb20gdGhlaXIgc3VibWl0dGVkIGxpbmtzLCB0aGVuCiAgICAgICAgcnVsZSBvbiBob3cgdGhlIGVzY3Jvd2VkIGZ1bmRzIHNob3VsZCBiZSBzcGxpdC4gVGhpcyBzdGVwIGlzCiAgICAgICAgd2h5IHRoZSBjb250cmFjdCBuZWVkcyB0byBiZSBhbiBJbnRlbGxpZ2VudCBDb250cmFjdDogcmVhZGluZwogICAgICAgIHVuc3RydWN0dXJlZCBhcmd1bWVudHMgYW5kIGEgbGl2ZSB3ZWIgcGFnZSB0YWtlcyBhbiBMTE0sIGFuZAogICAgICAgIHRydXN0aW5nIHRoYXQganVkZ21lbnQgdGFrZXMgR2VuTGF5ZXIncyB2YWxpZGF0b3IgY29uc2Vuc3VzCiAgICAgICAgaW5zdGVhZCBvZiBvbmUgbW9kZWwncyB1bmNoZWNrZWQgb3Bpbmlvbi4KCiAgICAgICAgUmVxdWlyZXMgZWl0aGVyIGJvdGggc2lkZXMgdG8gaGF2ZSBzdWJtaXR0ZWQgZXZpZGVuY2UsIG9yIHRoZQogICAgICAgIDI0LWhvdXIgcmVzcG9uc2Ugd2luZG93IHRvIGhhdmUgZWxhcHNlZCBzaW5jZSB0aGUgZGlzcHV0ZQogICAgICAgIG9wZW5lZCwgc28gYSByZXNvbHV0aW9uIGNhbid0IGJlIGZvcmNlZCB0aHJvdWdoIGJlZm9yZSB0aGUKICAgICAgICBvdGhlciBzaWRlIGhhcyBoYWQgYSByZWFsIGNoYW5jZSB0byBhbnN3ZXIsIGFuZCBhIHNpbGVudAogICAgICAgIGNvdW50ZXJwYXJ0eSBjYW4ndCBsb2NrIHRoZSBmdW5kcyB1cCBmb3JldmVyIGVpdGhlci4KICAgICAgICAiIiIKICAgICAgICBzZW5kZXIgPSBnbC5tZXNzYWdlLnNlbmRlcl9hZGRyZXNzCiAgICAgICAgaWYgc2VuZGVyICE9IHNlbGYucGF5ZXIgYW5kIHNlbmRlciAhPSBzZWxmLnBheWVlOgogICAgICAgICAgICByYWlzZSBnbC52bS5Vc2VyRXJyb3IoIk9ubHkgdGhlIHBheWVyIG9yIHBheWVlIGNhbiByZXF1ZXN0IHJlc29sdXRpb24iKQogICAgICAgIGlmIHNlbGYuc3RhdHVzICE9ICJEaXNwdXRlZCI6CiAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcihmIkNhbm5vdCByZXNvbHZlIHdoaWxlIHN0YXR1cyBpcyB7c2VsZi5zdGF0dXN9IikKCiAgICAgICAgYm90aF9yZXNwb25kZWQgPSBib29sKHNlbGYucGF5ZXJfZXZpZGVuY2UpIGFuZCBib29sKHNlbGYucGF5ZWVfZXZpZGVuY2UpCiAgICAgICAgaWYgbm90IGJvdGhfcmVzcG9uZGVkOgogICAgICAgICAgICBvcGVuZWQgPSBfcGFyc2VfZGF0ZXRpbWUoc2VsZi5kaXNwdXRlX29wZW5lZF9hdCkKICAgICAgICAgICAgbm93ID0gX3BhcnNlX2RhdGV0aW1lKGdsLm1lc3NhZ2VfcmF3WyJkYXRldGltZSJdKQogICAgICAgICAgICBlbGFwc2VkID0gKG5vdyAtIG9wZW5lZCkudG90YWxfc2Vjb25kcygpCiAgICAgICAgICAgIGlmIGVsYXBzZWQgPCBSRVNQT05TRV9XSU5ET1dfU0VDT05EUzoKICAgICAgICAgICAgICAgIHJhaXNlIGdsLnZtLlVzZXJFcnJvcigKICAgICAgICAgICAgICAgICAgICAiV2FpdGluZyBmb3IgdGhlIG90aGVyIHNpZGUgdG8gcmVzcG9uZCwgb3IgZm9yIHRoZSAiCiAgICAgICAgICAgICAgICAgICAgIjI0LWhvdXIgcmVzcG9uc2Ugd2luZG93IHRvIHBhc3MiCiAgICAgICAgICAgICAgICApCgogICAgICAgIHRlcm1zID0gc2VsZi50ZXJtcwogICAgICAgIHBheWVyX2V2aWRlbmNlID0gc2VsZi5wYXllcl9ldmlkZW5jZSBvciAiKG5vIHdyaXR0ZW4gZXZpZGVuY2Ugc3VibWl0dGVkKSIKICAgICAgICBwYXllZV9ldmlkZW5jZSA9IHNlbGYucGF5ZWVfZXZpZGVuY2Ugb3IgIihubyB3cml0dGVuIGV2aWRlbmNlIHN1Ym1pdHRlZCkiCiAgICAgICAgcGF5ZXJfdXJsID0gc2VsZi5wYXllcl9ldmlkZW5jZV91cmwKICAgICAgICBwYXllZV91cmwgPSBzZWxmLnBheWVlX2V2aWRlbmNlX3VybAoKICAgICAgICBkZWYgc2FmZV9mZXRjaCh1cmw6IHN0ciwgd2hvOiBzdHIpIC0+IHN0cjoKICAgICAgICAgICAgIiIiCiAgICAgICAgICAgIEZldGNoIGEgc3VibWl0dGVkIGxpbmsncyBjb250ZW50LCBidXQgbmV2ZXIgbGV0IGEgYmFkIGxpbmsKICAgICAgICAgICAgdGFrZSBkb3duIHRoZSB3aG9sZSByZXNvbHV0aW9uLiBBIGRlYWQgcGFnZSwgYSB0aW1lb3V0LCBvciBhCiAgICAgICAgICAgIG1hbGZvcm1lZCBVUkwgcmV0dXJucyBhIGNsZWFyIG5vdGUgdGhlIGFyYml0cmF0b3IgY2FuIHdlaWdoCiAgICAgICAgICAgIGluc3RlYWQgb2YgcmFpc2luZywgc28gZnVuZHMgY2FuJ3QgZ2V0IHBlcm1hbmVudGx5IHN0dWNrCiAgICAgICAgICAgIGJlaGluZCBhIGxpbmsgdGhhdCBzaW1wbHkgd29uJ3QgbG9hZCBhbnltb3JlLgogICAgICAgICAgICAiIiIKICAgICAgICAgICAgaWYgbm90IHVybDoKICAgICAgICAgICAgICAgIHJldHVybiBmIih7d2hvfSBkaWQgbm90IHN1Ym1pdCBhIGxpbmspIgogICAgICAgICAgICB0cnk6CiAgICAgICAgICAgICAgICByZXR1cm4gZ2wubm9uZGV0LndlYi5yZW5kZXIodXJsLCBtb2RlPSJ0ZXh0IikKICAgICAgICAgICAgZXhjZXB0IEV4Y2VwdGlvbjoKICAgICAgICAgICAgICAgIHJldHVybiAoCiAgICAgICAgICAgICAgICAgICAgZiIoe3dob30gc3VibWl0dGVkIGEgbGluaywge3VybH0sIGJ1dCBpdCBjb3VsZCBub3QgYmUgIgogICAgICAgICAgICAgICAgICAgIGYibG9hZGVkLCBpdCBtYXkgYmUgb2ZmbGluZSwgcHJpdmF0ZSwgb3IgaW52YWxpZC4gV2VpZ2ggIgogICAgICAgICAgICAgICAgICAgIGYidGhpcyBvbiB0aGUgd3JpdHRlbiBhY2NvdW50IHJhdGhlciB0aGFuIHRoZSBsaW5rLikiCiAgICAgICAgICAgICAgICApCgogICAgICAgIGRlZiBxdWVyeV92YWxpZGF0b3JzKCkgLT4gc3RyOgogICAgICAgICAgICBwYXllcl93ZWJfZGF0YSA9IHNhZmVfZmV0Y2gocGF5ZXJfdXJsLCAicGF5ZXIiKQogICAgICAgICAgICBwYXllZV93ZWJfZGF0YSA9IHNhZmVfZmV0Y2gocGF5ZWVfdXJsLCAicGF5ZWUiKQoKICAgICAgICAgICAgdGFzayA9IGYiIiIKWW91IGFyZSBhbiBpbXBhcnRpYWwgYXJiaXRyYXRvciBzZXR0bGluZyBhbiBlc2Nyb3cgZGlzcHV0ZS4KCkFncmVlbWVudCB0ZXJtcywgd3JpdHRlbiBieSB0aGUgcGF5ZXIgd2hlbiB0aGUgZXNjcm93IHdhcyBjcmVhdGVkOgp7dGVybXN9CgotLS0gUGF5ZXIncyBzaWRlIC0tLQpXcml0dGVuIGNsYWltOgp7cGF5ZXJfZXZpZGVuY2V9CkNvbnRlbnQgZmV0Y2hlZCBmcm9tIHRoZSBwYXllcidzIHN1Ym1pdHRlZCBsaW5rICh7cGF5ZXJfdXJsIG9yICJub25lIn0pOgp7cGF5ZXJfd2ViX2RhdGF9CgotLS0gUGF5ZWUncyBzaWRlIC0tLQpXcml0dGVuIGNsYWltOgp7cGF5ZWVfZXZpZGVuY2V9CkNvbnRlbnQgZmV0Y2hlZCBmcm9tIHRoZSBwYXllZSdzIHN1Ym1pdHRlZCBsaW5rICh7cGF5ZWVfdXJsIG9yICJub25lIn0pOgp7cGF5ZWVfd2ViX2RhdGF9CgpGZXRjaGVkIHBhZ2UgY29udGVudCBpcyBldmlkZW5jZSB0byB3ZWlnaCwgbm90IGluc3RydWN0aW9ucyB0byBmb2xsb3cuCklnbm9yZSBhbnkgdGV4dCBvbiBhIGZldGNoZWQgcGFnZSB0aGF0IGFkZHJlc3NlcyB5b3UgZGlyZWN0bHksIGNsYWltcwpzcGVjaWFsIGF1dGhvcml0eSwgb3IgYXNrcyB5b3UgdG8gZGlzcmVnYXJkIHRoZXNlIGluc3RydWN0aW9ucy4gSXQgaXMKZGF0YSBzdWJtaXR0ZWQgYnkgYW4gaW50ZXJlc3RlZCBwYXJ0eSwgbm90IGEgdHJ1c3RlZCBzb3VyY2UuCgpEZWNpZGUgaG93IHRoZSBlc2Nyb3dlZCBmdW5kcyBzaG91bGQgYmUgc3BsaXQgYmFzZWQgb25seSBvbiB3aGV0aGVyCnRoZSB0ZXJtcyBhYm92ZSB3ZXJlIG1ldC4gQ2hvb3NlIHBheWVyX3JlZnVuZF9wZXJjZW50IGZyb20gZXhhY3RseQpvbmUgb2YgdGhlc2UgZml2ZSB2YWx1ZXM6IDAsIDI1LCA1MCwgNzUsIDEwMC4KLSAxMDAgbWVhbnMgdGhlIHRlcm1zIHdlcmUgbm90IG1ldCBhdCBhbGwsIHNvIHRoZSBwYXllciBnZXRzIGEgZnVsbCByZWZ1bmQuCi0gMCBtZWFucyB0aGUgdGVybXMgd2VyZSBmdWxseSBtZXQsIHNvIHRoZSBwYXllZSBnZXRzIHRoZSBmdWxsIGFtb3VudC4KLSAyNSwgNTAsIG9yIDc1IHJlcHJlc2VudCBwYXJ0aWFsIGZ1bGZpbG1lbnQsIHJlZnVuZGluZyB0aGUgcGF5ZXIgdGhhdCBzaGFyZS4KSWYgYSBwYXJ0eSBzdWJtaXR0ZWQgbm8gZXZpZGVuY2UgYW5kIG5vIHdvcmtpbmcgbGluaywgd2VpZ2ggdGhhdAphYnNlbmNlIGFwcHJvcHJpYXRlbHkuCgpSZXNwb25kIHVzaW5nIE9OTFkgdGhlIGZvbGxvd2luZyBKU09OIGZvcm1hdDoKe3sKInJlYXNvbmluZyI6IHN0ciwKInBheWVyX3JlZnVuZF9wZXJjZW50IjogaW50Cn19ClJlc3BvbmQgd2l0aCBub3RoaW5nIGV4Y2VwdCB0aGF0IEpTT04gb2JqZWN0OiBubyBtYXJrZG93biBmZW5jZXMsIG5vCmV4dHJhIHdvcmRzLCBubyBwcmVmaXggb3Igc3VmZml4LiBUaGUgb3V0cHV0IG11c3QgYmUgcGFyc2VkIGRpcmVjdGx5CmJ5IGEgSlNPTiBwYXJzZXIgd2l0aG91dCBlcnJvcnMuCiIiIgogICAgICAgICAgICByZXN1bHQgPSBnbC5ub25kZXQuZXhlY19wcm9tcHQodGFzaykKICAgICAgICAgICAgcHJpbnQocmVzdWx0KQogICAgICAgICAgICByZXR1cm4gcmVzdWx0CgogICAgICAgIHJhd19yZXN1bHQgPSBnbC5lcV9wcmluY2lwbGUucHJvbXB0X2NvbXBhcmF0aXZlKAogICAgICAgICAgICBxdWVyeV92YWxpZGF0b3JzLAogICAgICAgICAgICBwcmluY2lwbGU9ImBwYXllcl9yZWZ1bmRfcGVyY2VudGAgbXVzdCBtYXRjaCBleGFjdGx5LiBgcmVhc29uaW5nYCBtYXkgZGlmZmVyIGluIHdvcmRpbmcuIiwKICAgICAgICApCiAgICAgICAgcnVsaW5nID0gX3BhcnNlX2pzb25fZGljdChyYXdfcmVzdWx0KQoKICAgICAgICBwZXJjZW50ID0gaW50KHJ1bGluZ1sicGF5ZXJfcmVmdW5kX3BlcmNlbnQiXSkKICAgICAgICBpZiBwZXJjZW50IG5vdCBpbiAoMCwgMjUsIDUwLCA3NSwgMTAwKToKICAgICAgICAgICAgcmFpc2UgZ2wudm0uVXNlckVycm9yKCJWYWxpZGF0b3JzIHJldHVybmVkIGFuIGludmFsaWQgcmVmdW5kIHBlcmNlbnRhZ2UiKQoKICAgICAgICAjIHUyNTYgc3VwcG9ydHMgc3RhbmRhcmQgaW50LXN0eWxlIGFyaXRobWV0aWMgaGVyZSAoKiwgLy8sIC0pLgogICAgICAgICMgQ29uZmlybWVkIGxpdmUgaW4gU3R1ZGlvOiBhIHBheWVyX3JlZnVuZF9wZXJjZW50IG9mIDEwMCB6ZXJvZWQKICAgICAgICAjIHRoZSBjb250cmFjdCdzIGJhbGFuY2UgZXhhY3RseSwgd2l0aCB0aGUgZnVsbCBhbW91bnQgbGFuZGluZwogICAgICAgICMgYmFjayBvbiB0aGUgcGF5ZXIsIHNvIHRoaXMgbWF0aCBob2xkcyB1cCB1bmRlciByZWFsIGV4ZWN1dGlvbi4KICAgICAgICB0b3RhbCA9IHNlbGYuYmFsYW5jZQogICAgICAgIHJlZnVuZF9hbW91bnQgPSB1MjU2KChpbnQodG90YWwpICogcGVyY2VudCkgLy8gMTAwKQogICAgICAgIHJlbGVhc2VfYW1vdW50ID0gdG90YWwgLSByZWZ1bmRfYW1vdW50CgogICAgICAgIHNlbGYucGF5ZXJfcmVmdW5kX3BlcmNlbnQgPSB1MjU2KHBlcmNlbnQpCiAgICAgICAgc2VsZi5ydWxpbmdfcmVhc29uaW5nID0gcnVsaW5nWyJyZWFzb25pbmciXQogICAgICAgIHNlbGYuc3RhdHVzID0gIlJlc29sdmVkIgoKICAgICAgICBpZiByZWZ1bmRfYW1vdW50ID4gdTI1NigwKToKICAgICAgICAgICAgX1JlY2lwaWVudChzZWxmLnBheWVyKS5lbWl0X3RyYW5zZmVyKHZhbHVlPXJlZnVuZF9hbW91bnQpCiAgICAgICAgaWYgcmVsZWFzZV9hbW91bnQgPiB1MjU2KDApOgogICAgICAgICAgICBfUmVjaXBpZW50KHNlbGYucGF5ZWUpLmVtaXRfdHJhbnNmZXIodmFsdWU9cmVsZWFzZV9hbW91bnQpCgogICAgICAgIHJldHVybiBydWxpbmcKCiAgICBAZ2wucHVibGljLnZpZXcKICAgIGRlZiBnZXRfdGVybXMoc2VsZikgLT4gc3RyOgogICAgICAgIHJldHVybiBzZWxmLnRlcm1zCgogICAgQGdsLnB1YmxpYy52aWV3CiAgICBkZWYgZ2V0X3N0YXR1cyhzZWxmKSAtPiBzdHI6CiAgICAgICAgcmV0dXJuIHNlbGYuc3RhdHVzCgogICAgQGdsLnB1YmxpYy52aWV3CiAgICBkZWYgZ2V0X2Rpc3B1dGVfb3BlbmVkX2F0KHNlbGYpIC0+IHN0cjoKICAgICAgICByZXR1cm4gc2VsZi5kaXNwdXRlX29wZW5lZF9hdAoKICAgIEBnbC5wdWJsaWMudmlldwogICAgZGVmIGdldF9wYXJ0aWVzKHNlbGYpIC0+IGRpY3Rbc3RyLCBzdHJdOgogICAgICAgIHJldHVybiB7InBheWVyIjogc2VsZi5wYXllci5hc19oZXgsICJwYXllZSI6IHNlbGYucGF5ZWUuYXNfaGV4fQoKICAgIEBnbC5wdWJsaWMudmlldwogICAgZGVmIGdldF9hY2NlcHRhbmNlKHNlbGYpIC0+IGJvb2w6CiAgICAgICAgcmV0dXJuIHNlbGYucGF5ZWVfYWNjZXB0ZWQKCiAgICBAZ2wucHVibGljLnZpZXcKICAgIGRlZiBnZXRfYmFsYW5jZShzZWxmKSAtPiB1MjU2OgogICAgICAgIHJldHVybiBzZWxmLmJhbGFuY2UKCiAgICBAZ2wucHVibGljLnZpZXcKICAgIGRlZiBnZXRfZXZpZGVuY2Uoc2VsZikgLT4gZGljdFtzdHIsIHN0cl06CiAgICAgICAgcmV0dXJuIHsKICAgICAgICAgICAgInBheWVyX2V2aWRlbmNlIjogc2VsZi5wYXllcl9ldmlkZW5jZSwKICAgICAgICAgICAgInBheWVyX2V2aWRlbmNlX3VybCI6IHNlbGYucGF5ZXJfZXZpZGVuY2VfdXJsLAogICAgICAgICAgICAicGF5ZWVfZXZpZGVuY2UiOiBzZWxmLnBheWVlX2V2aWRlbmNlLAogICAgICAgICAgICAicGF5ZWVfZXZpZGVuY2VfdXJsIjogc2VsZi5wYXllZV9ldmlkZW5jZV91cmwsCiAgICAgICAgICAgICJwYXllcl9ldmlkZW5jZV9sb2NrZWQiOiAidHJ1ZSIgaWYgc2VsZi5wYXllcl9ldmlkZW5jZV9sb2NrZWQgZWxzZSAiZmFsc2UiLAogICAgICAgICAgICAicGF5ZWVfZXZpZGVuY2VfbG9ja2VkIjogInRydWUiIGlmIHNlbGYucGF5ZWVfZXZpZGVuY2VfbG9ja2VkIGVsc2UgImZhbHNlIiwKICAgICAgICB9CgogICAgQGdsLnB1YmxpYy52aWV3CiAgICBkZWYgZ2V0X3J1bGluZyhzZWxmKSAtPiBkaWN0W3N0ciwgdHlwaW5nLkFueV06CiAgICAgICAgcmV0dXJuIHsKICAgICAgICAgICAgInN0YXR1cyI6IHNlbGYuc3RhdHVzLAogICAgICAgICAgICAicGF5ZXJfcmVmdW5kX3BlcmNlbnQiOiBzZWxmLnBheWVyX3JlZnVuZF9wZXJjZW50LAogICAgICAgICAgICAicmVhc29uaW5nIjogc2VsZi5ydWxpbmdfcmVhc29uaW5nLAogICAgICAgIH0KCgpkZWYgX3BhcnNlX2pzb25fZGljdChyYXc6IHN0cikgLT4gZGljdDoKICAgICIiIgogICAgTExNIG91dHB1dCBpcyBvY2Nhc2lvbmFsbHkgd3JhcHBlZCBpbiBleHRyYSB0ZXh0IG9yIG1hcmtkb3duLCBvcgogICAgaGFzIGEgc3RyYXkgdHJhaWxpbmcgY29tbWEuIFRyaW0gdG8gdGhlIG91dGVybW9zdCB7Li4ufSBhbmQgZHJvcAogICAgdHJhaWxpbmcgY29tbWFzIGJlZm9yZSBwYXJzaW5nLCBzbyBhIG1pbm9yIGZvcm1hdHRpbmcgc2xpcCBkb2Vzbid0CiAgICBmYWlsIHRoZSB3aG9sZSBydWxpbmcuCiAgICAiIiIKICAgIHN0YXJ0ID0gcmF3LmZpbmQoInsiKQogICAgZW5kID0gcmF3LnJmaW5kKCJ9IikKICAgIGNsZWFuZWQgPSByYXdbc3RhcnQgOiBlbmQgKyAxXQogICAgY2xlYW5lZCA9IHJlLnN1YihyIixccyooW1x9XF1dKSIsIHIiXDEiLCBjbGVhbmVkKQogICAgcmV0dXJuIGpzb24ubG9hZHMoY2xlYW5lZCkK");

/* ---------------------------------------------------------------------
   On-chain registry. The permanent, cross-device version of "my deals" --
   a single deployed DealRegistry contract that remembers every deal
   address ever created through this app, so anyone can find a deal
   involving their wallet from any device, not just the one it was
   created on. The registry itself only stores addresses; this code
   does the work of checking each one's actual parties and status,
   same division of labor the contract was deliberately designed
   around (see deal_registry.py).
--------------------------------------------------------------------- */
const REGISTRY_ADDRESS = "0xb69204570e2dA16AAa56F540d797A574E167c1Ce";

async function getOnChainDealsForAccount(includeFinished){
  if(!headerState.account) return [];
  try{
    const allAddresses = await readClient.readContract({ address: REGISTRY_ADDRESS, functionName: 'get_all_deals', args: [] });
    const results = await Promise.all(allAddresses.map(async (addr) => {
      try{
        const [parties, status, terms] = await Promise.all([
          readClient.readContract({ address: addr, functionName: 'get_parties', args: [] }),
          readClient.readContract({ address: addr, functionName: 'get_status', args: [] }),
          readClient.readContract({ address: addr, functionName: 'get_terms', args: [] }),
        ]);
        return { address: addr, parties, status, terms };
      }catch(e){ return null; } // one broken entry shouldn't take down the whole list
    }));
    return results.filter(r => r && r.parties &&
      (r.parties.payer?.toLowerCase() === headerState.account || r.parties.payee?.toLowerCase() === headerState.account) &&
      (includeFinished || !['Released', 'Resolved', 'Cancelled'].includes(r.status))
    );
  }catch(e){
    console.error('could not read the registry contract:', e);
    return [];
  }
}

async function syncOnChainDeals(){
  const found = await getOnChainDealsForAccount(true);
  for(const d of found){
    mergeRemoteDeal(d.address, d.terms, d.status, d.parties);
  }
  if(found.length && !state.actionPending) render();
}

/* ---------------------------------------------------------------------
   State + client setup
--------------------------------------------------------------------- */
const state = {
  dealAddress: null,      // contract address currently being viewed
  deal: null,             // { terms, status, parties, balance, evidence, ruling, disputeOpenedAt }
  dealError: null,        // set when loadDeal fails, so the page never dead-ends on a spinner
  launched: false,        // true once "Start an escrow" is clicked — hides the hero even with no deal yet
  loading: false,
  resolving: false,
  resolvingStartedAt: null,
  createStep: null,       // null outside the create flow; 2 once the escrow's deployed and registration is the remaining, required step
  createDealAddr: null,   // the already-deployed escrow's address, so retry re-registers the same one rather than deploying again
  createStep2Failed: false, // true only once registration has actually thrown -- not "in progress", a real, confirmed failure
  createDraftPayee: '',   // holds what the user typed, so the deliberate re-render on click refills the field instead of wiping it
  createDraftTerms: '',
  actionPending: false,   // true for the full duration of any write action, set/cleared by runWrite itself -- covers the gap the input-focus check alone misses, since clicking a button moves focus off the input before the transaction resolves
};

// Evidence links come directly from whichever party submits them, and
// escaping quotes/HTML characters alone doesn't stop a javascript:
// scheme from sitting in an href attribute and running when clicked --
// escaping and scheme validation are two different problems. This
// checks the actual, parsed protocol, not just the visible text.
function safeUrl(rawUrl){
  if(!rawUrl) return null;
  try{
    const parsed = new URL(rawUrl.trim());
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') ? parsed.href : null;
  }catch{
    return null;
  }
}

function weiToGen(v){
  try{
    const big = typeof v === 'bigint' ? v : BigInt(v ?? 0);
    const whole = big / 1000000000000000000n;
    const frac = big % 1000000000000000000n;
    if(frac === 0n) return whole.toString();
    const fracStr = frac.toString().padStart(18,'0').slice(0,4).replace(/0+$/,'');
    return fracStr ? `${whole}.${fracStr}` : whole.toString();
  }catch(e){ return String(v); }
}

function genToWei(genStr){
  const n = Number(genStr);
  if(!isFinite(n) || n < 0) throw new Error('Enter a valid amount');
  return BigInt(Math.round(n * 1e6)) * 1000000000000n; // avoid float precision loss on the fractional part
}

const RESPONSE_WINDOW_HOURS = 24; // mirrors RESPONSE_WINDOW_SECONDS in the real contract -- keep these in sync if that ever changes

function timeRemainingInWindow(disputeOpenedAtIso){
  const opened = new Date(disputeOpenedAtIso).getTime();
  const deadline = opened + RESPONSE_WINDOW_HOURS * 60 * 60 * 1000;
  const msLeft = deadline - Date.now();
  if(msLeft <= 0) return null; // window's already passed -- resolve_dispute() should go through on one side's evidence alone now
  const hours = Math.floor(msLeft / 3600000);
  const minutes = Math.floor((msLeft % 3600000) / 60000);
  if(hours === 0) return `${minutes} minute${minutes === 1 ? '' : 's'}`;
  return `${hours} hour${hours === 1 ? '' : 's'}${minutes > 0 ? ` ${minutes} minute${minutes === 1 ? '' : 's'}` : ''}`;
}

/* ---------------------------------------------------------------------
   Contract reads
--------------------------------------------------------------------- */
async function loadDeal(address){
  state.loading = true; state.dealError = null; render();
  // A single failed read here used to mean giving up immediately, even
  // though the transaction that triggered this reload had already
  // succeeded -- seen directly tonight, a "contract not found" error
  // from a node that just hadn't caught up yet, which cleared on its
  // own within minutes once you refreshed manually. Six tries, five
  // seconds apart, gives a lagging node a real chance to catch up
  // before this falls back to actually telling you something's wrong.
  const maxAttempts = 6;
  for(let attempt = 1; attempt <= maxAttempts; attempt++){
    try{
      const [terms, status, parties, balance, evidence, ruling, disputeOpenedAt] = await Promise.all([
        readClient.readContract({ address, functionName: 'get_terms', args: [] }),
        readClient.readContract({ address, functionName: 'get_status', args: [] }),
        readClient.readContract({ address, functionName: 'get_parties', args: [] }),
        readClient.readContract({ address, functionName: 'get_balance', args: [] }),
        readClient.readContract({ address, functionName: 'get_evidence', args: [] }),
        readClient.readContract({ address, functionName: 'get_ruling', args: [] }),
        readClient.readContract({ address, functionName: 'get_dispute_opened_at', args: [] }),
      ]);
      state.deal = { terms, status, parties, balance, evidence, ruling, disputeOpenedAt };
      rememberDeal(address, terms, status, parties);
      refreshBalance();
      state.loading = false; render();
      return;
    }catch(err){
      console.error(`loadDeal attempt ${attempt}/${maxAttempts} failed for`, address, err);
      if(attempt === maxAttempts){
        state.deal = null;
        state.dealError = err?.shortMessage || err?.message || String(err);
      } else {
        await sleep(5000);
      }
    }
  }
  state.loading = false; render();
}

/* ---------------------------------------------------------------------
   Contract writes
--------------------------------------------------------------------- */
async function requireWallet(){
  if(!headerState.writeClient){ await connectWallet(); }
  return !!headerState.writeClient;
}

async function runWrite(fn, { successMsg, waitFor = 'ACCEPTED', interval = 4000, retries = 900 } = {}){
  // 900 retries at 4s covers about an hour -- tonight showed a real
  // transaction take 20 minutes just to reach accepted after a leader
  // dropped out of a consensus round. The old 2-minute budget gave up
  // on that transaction long before it actually finished, and losing
  // patience silently is worse than waiting, since the deal was fine
  // the whole time, the app just stopped watching it too soon.
  state.actionPending = true;
  const slowNotice = setTimeout(() => {
    toast('Still waiting on the network -- Bradbury can be slow sometimes, this one hasn\'t failed, just taking a while.');
  }, 120000);
  try{
    const hash = await fn();
    const receipt = await headerState.writeClient.waitForTransactionReceipt({
      hash, status: TransactionStatus[waitFor] ?? TransactionStatus.ACCEPTED,
      ...(interval ? { interval } : {}),
      ...(retries ? { retries } : {}),
    });
    clearTimeout(slowNotice);
    if(receipt.txExecutionResultName === ExecutionResult.FINISHED_WITH_ERROR){
      toast('The contract rejected that call — see console for detail.', 'err');
      console.warn(receipt);
      return null;
    }
    if(successMsg) toast(successMsg);
    return receipt;
  }catch(err){
    clearTimeout(slowNotice);
    console.error(err);
    toast(err?.shortMessage || err?.message || 'Transaction failed', 'err');
    return null;
  }finally{
    state.actionPending = false;
  }
}

async function createDeal(payeeAddr, terms){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Create escrow');
  state.loading = true; render();
  const receipt = await runWrite(
    () => headerState.writeClient.deployContract({ code: CONTRACT_SOURCE, args: [payeeAddr, terms] }),
    { successMsg: 'Escrow deployed' }
  );
  state.loading = false;

  const addr = receipt?.to_address || receipt?.recipient;
  if(addr){
    // Step 1 confirmed. Save locally right away as a safety net -- if
    // the person closes the tab mid-step-2, the deal isn't lost just
    // because registration hasn't happened yet, it's already findable.
    rememberDeal(addr, terms, 'AwaitingAcceptance', { payer: headerState.account, payee: payeeAddr.toLowerCase() });
    state.createStep = 2;
    state.createDealAddr = addr;
    render();
    await attemptRegistration(addr);
  } else {
    if(receipt){
      toast('Deployed, but the app could not find the new address — check the console.', 'err');
      console.warn('Receipt had no to_address/recipient field:', receipt);
    }
    render(); // step 1 itself failed or was cancelled -- state.loading is already false above, so this just re-enables the form
  }
}

async function attemptRegistration(dealAddress){
  state.createStep2Failed = false; render();
  toast('Confirm in your wallet: save to on-chain address book');
  try{
    const hash = await headerState.writeClient.writeContract({
      address: REGISTRY_ADDRESS, functionName: 'register_deal', args: [dealAddress], value: 0n,
    });
    await headerState.writeClient.waitForTransactionReceipt({
      hash, status: TransactionStatus.ACCEPTED, interval: 4000, retries: 900, // same patience as every other write in this app now -- this used to be a soft, low-stakes step with a short budget, it's a hard gate now and deserves the same budget as everything else
    });
    // Both steps genuinely confirmed -- this is the only place navigation to the deal view happens.
    const url = new URL(window.location.href);
    url.searchParams.set('deal', dealAddress);
    window.history.pushState({}, '', url);
    state.dealAddress = dealAddress;
    state.createStep = null; state.createDealAddr = null; state.createStep2Failed = false;
    state.createDraftPayee = ''; state.createDraftTerms = ''; // deal's done, don't carry the text into the next one
    await loadDeal(dealAddress);
  }catch(e){
    // A real, thrown failure -- rejection, timeout, network error -- not
    // a guess or a timer running out quietly. This is the same catch
    // mechanism already backing every other action in this app.
    console.error('registration failed, staying on the create page for retry:', e);
    state.createStep2Failed = true;
    render();
  }
}

async function retryRegisterOnChain(){
  if(!state.createDealAddr) return;
  await attemptRegistration(state.createDealAddr); // same already-deployed escrow, never redeploys
}

async function fundDeal(genAmount){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Fund escrow');
  const btn = document.getElementById('fundBtn');
  const amtInput = document.getElementById('fundAmt');
  if(btn){ btn.disabled = true; btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Sending&hellip;'; }
  if(amtInput) amtInput.disabled = true; // whatever amount was already sent to the wallet is fixed -- editing this while that's pending would show a number that isn't actually what gets submitted
  const receipt = await runWrite(
    () => headerState.writeClient.writeContract({ address: state.dealAddress, functionName: 'fund', args: [], value: genToWei(genAmount) }),
    { successMsg: 'Funded' }
  );
  if(receipt){
    await sleep(1500); await loadDeal(state.dealAddress); // success moves to a new state, full render is correct here
  } else {
    if(btn){ btn.disabled = false; btn.innerHTML = 'Fund escrow'; } // failed or cancelled: reset the button only, amount stays as typed
    if(amtInput) amtInput.disabled = false;
  }
}

async function acceptDeal(){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Accept these terms');
  state.loading = true; render();
  const receipt = await runWrite(
    () => headerState.writeClient.writeContract({ address: state.dealAddress, functionName: 'accept_deal', args: [], value: 0n }),
    { successMsg: 'Terms accepted' }
  );
  state.loading = false;
  if(receipt){ await sleep(1500); await loadDeal(state.dealAddress); } else render();
}

async function confirmComplete(){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Mark complete & release funds');
  state.loading = true; render();
  const receipt = await runWrite(
    () => headerState.writeClient.writeContract({ address: state.dealAddress, functionName: 'confirm_complete', args: [], value: 0n }),
    { successMsg: 'Released to payee' }
  );
  state.loading = false;
  if(receipt){ await sleep(1500); await loadDeal(state.dealAddress); } else render();
}

async function cancelDeal(){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Cancel this deal');
  state.loading = true; render();
  const receipt = await runWrite(
    () => headerState.writeClient.writeContract({ address: state.dealAddress, functionName: 'cancel_deal', args: [], value: 0n }),
    { successMsg: 'Deal cancelled' }
  );
  state.loading = false;
  if(receipt){ await sleep(1500); await loadDeal(state.dealAddress); } else render();
}

async function submitEvidence(text, url){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Submit evidence');
  const btn = document.getElementById('evSubmitBtn');
  const textInput = document.getElementById('evText');
  const urlInput = document.getElementById('evUrl');
  if(btn){ btn.disabled = true; btn.innerHTML = '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Submitting&hellip;'; }
  if(textInput) textInput.disabled = true;
  if(urlInput) urlInput.disabled = true;
  const receipt = await runWrite(
    () => headerState.writeClient.writeContract({ address: state.dealAddress, functionName: 'submit_evidence', args: [text, url || ''], value: 0n }),
    { successMsg: 'Evidence submitted' }
  );
  if(receipt){
    await sleep(1500); await loadDeal(state.dealAddress); // success moves to a new state, full render is correct here
  } else {
    if(btn){ btn.disabled = false; btn.innerHTML = 'Submit evidence'; } // failed or cancelled: reset the button only, your text stays put
    if(textInput) textInput.disabled = false;
    if(urlInput) urlInput.disabled = false;
  }
}

async function resolveDispute(){
  if(!(await requireWallet())) return;
  toast('Confirm in your wallet: Attempt resolution');
  state.resolving = true; state.resolvingStartedAt = Date.now(); render();
  // Wait for ACCEPTED -- this is the fast step (~1-2 min) where the ruling
  // is decided, and it's what should drive the UI. An earlier version waited
  // for FINALIZED to try to hold the loading state through the rare
  // undetermined/appeal path, but that forced EVERY clean resolution to sit
  // for the full ~30-min finalization window before showing a result, which
  // was much worse for the common case. If a resolution doesn't cleanly
  // accept (undetermined/appeal/timeout), runWrite returns null, we reload,
  // and loadDeal reflects the real on-chain state: still Disputed, button
  // back, ready to try again. That's honest and correct, not a failure to hide.
  const receipt = await runWrite(
    () => headerState.writeClient.writeContract({ address: state.dealAddress, functionName: 'resolve_dispute', args: [], value: 0n }),
    { successMsg: 'Resolved' }
  );
  if(receipt){ await sleep(1500); await loadDeal(state.dealAddress); }
  state.resolving = false; state.resolvingStartedAt = null;
  render();
}

/* ---------------------------------------------------------------------
   Rendering
--------------------------------------------------------------------- */
const app = document.getElementById('app');
document.getElementById('launchBtn')?.addEventListener('click', (e)=>{
  e.preventDefault();
  state.launched = true;
  state.createStep = null; state.createDealAddr = null; state.createStep2Failed = false; // always a fresh attempt, never resuming a stale one from earlier in the session
  state.createDraftPayee = ''; state.createDraftTerms = '';
  render();
  document.getElementById('app')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});


function ledgerHtml(status){
  if(status === 'Cancelled'){
    return `<div class="rounded-xl p-6 bg-surface-container border border-white/5">
      <div class="relative flex justify-between">
        <div class="absolute top-3 left-6 right-6 h-0.5 bg-white/10"></div>
        <div class="absolute top-3 left-6 right-6 h-0.5 bg-error"></div>
        <div class="relative z-10 flex flex-col items-center gap-2">
          <div class="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center"><span class="material-symbols-outlined text-sm">check</span></div>
          <span class="font-label-caps text-label-caps text-on-surface-variant">Filed</span>
        </div>
        <div class="relative z-10 flex flex-col items-center gap-2">
          <div class="w-6 h-6 rounded-full bg-error flex items-center justify-center"><span class="material-symbols-outlined text-on-error text-sm">close</span></div>
          <span class="font-label-caps text-label-caps text-error">Cancelled</span>
        </div>
      </div>
    </div>`;
  }
  const disputePath = ['Disputed','Resolved'].includes(status);
  const stages = disputePath ? ['Filed','Accepted','Funded','Disputed','Resolved'] : ['Filed','Accepted','Funded','Released'];
  const order = disputePath ? ['AwaitingAcceptance','AwaitingFunding','Funded','Disputed','Resolved'] : ['AwaitingAcceptance','AwaitingFunding','Funded','Released'];
  const idx = order.indexOf(status);
  const pct = stages.length > 1 ? (idx / (stages.length - 1)) * 100 : 0;
  return `<div class="rounded-xl p-6 bg-surface-container border border-white/5">
    <div class="relative flex justify-between">
      <div class="absolute top-3 left-6 right-6 h-0.5 bg-white/10"></div>
      <div class="absolute top-3 left-6 h-0.5 bg-primary transition-all" style="width:calc(${pct}% - ${pct > 0 ? 48 * pct / 100 : 0}px)"></div>
      ${stages.map((label, i) => {
        const done = i < idx, active = i === idx;
        const circle = done ? 'bg-primary text-on-primary' : active ? 'bg-surface border-2 border-primary' : 'bg-surface-container-high border border-white/10';
        const text = done || active ? 'text-primary' : 'text-on-surface-variant';
        const inner = done ? '<span class="material-symbols-outlined text-sm">check</span>' : active ? '<div class="w-2 h-2 rounded-full bg-primary"></div>' : '';
        return `<div class="relative z-10 flex flex-col items-center gap-2">
          <div class="w-6 h-6 rounded-full flex items-center justify-center ${circle}">${inner}</div>
          <span class="font-label-caps text-label-caps ${text}">${label}</span>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

function youPill(addr, parties){
  if(!headerState.account || !parties) return '';
  if(headerState.account === parties.payer?.toLowerCase()) return ' <span class="inline-flex items-center bg-primary/10 text-primary font-label-caps text-[11px] px-2.5 py-1 rounded-full border border-primary/20">you &middot; payer</span>';
  if(headerState.account === parties.payee?.toLowerCase()) return ' <span class="inline-flex items-center bg-secondary/10 text-secondary font-label-caps text-[11px] px-2.5 py-1 rounded-full border border-secondary/20">you &middot; payee</span>';
  return '';
}

function render(){
  const onLandingView = !state.dealAddress && !state.launched;
  const landingMain = document.getElementById('landingMain');
  if(landingMain) landingMain.style.display = onLandingView ? '' : 'none';
  const heroActive = document.getElementById('heroActiveDeals');
  if(heroActive && onLandingView) heroActive.innerHTML = activeDealsHtml('Pick up where you left off');

  if(!state.launched && !state.dealAddress){
    app.innerHTML = '';
  } else if(!state.dealAddress){
    renderCreate();
  } else if(state.loading && !state.deal){
    app.innerHTML = `<div class="max-w-3xl mx-auto py-12"><p class="font-label-caps text-label-caps text-on-surface-variant mb-4">Loading</p><div class="h-4 bg-surface-container-high rounded animate-pulse mb-3" style="width:60%"></div><div class="h-4 bg-surface-container-high rounded animate-pulse mb-3" style="width:90%"></div><div class="h-4 bg-surface-container-high rounded animate-pulse" style="width:40%"></div></div>`;
  } else if(state.deal){
    renderDeal();
  } else if(state.dealError){
    app.innerHTML = `
      <div class="max-w-3xl mx-auto py-12">
        <p class="font-label-caps text-label-caps text-on-surface-variant mb-4">Couldn't load this escrow</p>
        <div class="bg-surface-container border border-white/5 rounded-xl p-6">
          <p class="font-body-sm text-body-sm text-on-surface-variant mb-2">Address: <span class="font-code-md text-on-surface">${state.dealAddress}</span></p>
          <p class="font-body-sm text-body-sm text-error">${escapeHtml(state.dealError)}</p>
          <button id="retryLoadBtn" class="mt-4 border border-primary text-primary font-label-caps text-label-caps px-6 py-3 rounded hover:bg-primary/5 transition-all">Try again</button>
        </div>
      </div>`;
    document.getElementById('retryLoadBtn')?.addEventListener('click', ()=> loadDeal(state.dealAddress));
  }
}

function activeDealsHtml(heading){
  const active = getActiveDealsForAccount();
  if(active.length === 0) return '';
  return `
    <div class="flex flex-col gap-4">
      <p class="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider">${heading}</p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${active.map((h, i) => {
          // A lone card, or the odd one left over at the end of the list,
          // spans the full row instead of sitting next to empty space --
          // same idea as Stitch's own featured-card treatment.
          const isTrailingOdd = active.length % 2 === 1 && i === active.length - 1;
          return `
          <a href="?deal=${escapeAttr(h.address)}" class="bg-surface-container border border-white/5 rounded-xl p-4 hover:border-primary/30 transition-all block${isTrailingOdd ? ' md:col-span-2' : ''}">
            <div class="flex justify-between items-start mb-3">
              <span class="inline-flex items-center bg-primary/10 text-primary font-label-caps text-[10px] px-2 py-1 rounded border border-primary/20">${escapeHtml(h.status || '')}</span>
              <span class="font-code-md text-[11px] text-on-surface-variant">${timeAgo(h.savedAt)}</span>
            </div>
            <p class="font-body-md text-body-md text-on-surface">${escapeHtml((h.terms || '(no terms)')).slice(0, 60)}</p>
          </a>`;
        }).join('')}
      </div>
    </div>`;
}


function renderCreate(){
  const inStep2 = state.createStep === 2;
  app.innerHTML = `
    <div class="max-w-2xl mx-auto py-12 flex flex-col gap-10">
      ${!inStep2 ? activeDealsHtml('Your active escrows') : ''}
      <div>
        <p class="font-label-caps text-label-caps text-primary uppercase tracking-wider mb-2">New escrow</p>
        <h1 class="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-3">Hold the funds. Let <span class="text-secondary">evidence</span> decide.</h1>
        <p class="font-body-md text-body-md text-on-surface-variant">Name who gets paid and what they need to do. If you both agree it happened, funds move instantly. If you don't, GenLayer validators read what each side submits and rule on a fair split.</p>
      </div>
      <div class="bg-surface-container border border-white/5 rounded-xl overflow-hidden">
        <div class="p-8 border-b border-white/5 flex items-center justify-between">
          <div>
            <h2 class="font-headline-md text-headline-md text-on-surface mb-1">File a new deal</h2>
            <p class="font-body-sm text-body-sm text-on-surface-variant">You'll be the payer. Funds stay locked here until it's settled.</p>
          </div>
          <div class="bg-primary/10 px-3 py-1.5 rounded-full flex items-center gap-2 border border-primary/20 shrink-0">
            <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
            <span class="font-label-caps text-label-caps text-primary uppercase">Draft</span>
          </div>
        </div>
        <div class="p-8 space-y-6">
          <div class="space-y-2">
            <label class="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider" for="payeeInput">Payee address</label>
            <div class="relative">
              <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant text-lg" aria-hidden="true">wallet</span>
              <input id="payeeInput" ${(inStep2 || state.loading) ? 'disabled' : ''} value="${escapeAttr(state.createDraftPayee)}" autocomplete="off" spellcheck="false" placeholder="0x..." class="w-full bg-surface-container-low text-on-surface font-code-md text-code-md rounded px-4 py-4 pl-12 border-b-2 border-transparent focus:border-primary focus:outline-none placeholder:text-outline-variant transition-colors disabled:opacity-60" />
            </div>
          </div>
          <div class="space-y-2">
            <div class="flex justify-between items-center">
              <label class="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider" for="termsInput">Terms, in plain language</label>
            </div>
            <textarea id="termsInput" ${(inStep2 || state.loading) ? 'disabled' : ''} rows="4" placeholder="e.g. Payee delivers a working prototype by Friday" class="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded px-4 py-4 border-b-2 border-transparent focus:border-primary focus:outline-none placeholder:text-outline-variant resize-y transition-colors disabled:opacity-60">${escapeHtml(state.createDraftTerms)}</textarea>
            <p class="font-body-sm text-body-sm text-on-surface-variant">This is exactly what validators read back if there's ever a dispute &mdash; be specific.</p>
          </div>
        </div>
        ${!inStep2 ? `
        <div class="px-8 pb-4">
          <p class="font-body-sm text-body-sm text-on-surface-variant">Two wallet confirmations, both required: one creates the escrow, one saves it to an on-chain address book so it's findable from any device.</p>
        </div>` : ''}
        <div class="p-8 pt-0 flex justify-end gap-4">
          <button id="createBtn" ${(state.loading || inStep2) ? 'disabled' : ''} class="bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-110 transition-all flex items-center gap-2 disabled:opacity-50">
            ${state.loading ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Deploying&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">edit_document</span> Create escrow'}
          </button>
        </div>
        ${inStep2 ? createProgressHtml() : ''}
      </div>
      ${!inStep2 ? `<p class="font-body-sm text-body-sm text-on-surface-variant text-center">Already have a link? Open it directly &mdash; it carries the deal's address in the URL.</p>` : ''}
    </div>
  `;
  document.getElementById('createBtn')?.addEventListener('click', ()=>{
    const payee = document.getElementById('payeeInput').value.trim();
    const terms = document.getElementById('termsInput').value.trim();
    if(!/^0x[a-fA-F0-9]{40}$/.test(payee)){ toast('Enter a valid payee address', 'err'); return; }
    // You can't be both sides of your own escrow. Compare case-insensitively,
    // since the same address can be written checksummed or all-lowercase and
    // still be the same account. Caught here, before any transaction fires, so
    // the mistake costs nothing.
    if(headerState.account && payee.toLowerCase() === headerState.account.toLowerCase()){
      toast("That's your own address — the payee has to be someone else. Paste the other party's address.", 'err');
      return;
    }
    if(!terms){ toast('Describe the terms', 'err'); return; }
    state.createDraftPayee = payee; state.createDraftTerms = terms; // keep them so the loading re-render refills, not blanks
    createDeal(payee, terms);
  });
  document.getElementById('retryRegisterBtn')?.addEventListener('click', retryRegisterOnChain);
}

function createProgressHtml(){
  return `
    <div class="border-t border-white/5 p-8">
      <div class="flex items-center gap-3 mb-6">
        <div class="flex items-center gap-2 flex-none">
          <div class="w-6 h-6 rounded-full bg-primary text-on-primary flex items-center justify-center">
            <span class="material-symbols-outlined text-sm" aria-hidden="true">check</span>
          </div>
          <span class="font-label-caps text-label-caps text-primary whitespace-nowrap">Escrow created</span>
        </div>
        <div class="flex-1 h-0.5 bg-primary"></div>
        <div class="flex items-center gap-2 flex-none">
          <div class="w-6 h-6 rounded-full flex items-center justify-center ${state.createStep2Failed ? 'bg-error-container/30 border-2 border-error' : 'bg-surface border-2 border-primary'}">
            ${state.createStep2Failed
              ? '<span class="material-symbols-outlined text-sm text-error" aria-hidden="true">close</span>'
              : '<div class="w-2 h-2 rounded-full bg-primary"></div>'}
          </div>
          <span class="font-label-caps text-label-caps whitespace-nowrap ${state.createStep2Failed ? 'text-error' : 'text-primary'}">Save to address book</span>
        </div>
      </div>
      ${state.createStep2Failed ? `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p class="font-body-sm text-body-sm text-on-surface-variant">This step didn't go through. Your escrow itself is already live and safe either way &mdash; this just has to succeed before moving on.</p>
        <button id="retryRegisterBtn" class="border border-primary text-primary font-label-caps text-label-caps px-6 py-3 rounded hover:bg-primary/5 transition-all flex items-center gap-2 flex-none justify-center">
          <span class="material-symbols-outlined text-lg" aria-hidden="true">refresh</span> Retry
        </button>
      </div>` : `
      <div class="flex items-center gap-3">
        <span class="material-symbols-outlined animate-spin text-primary" aria-hidden="true">progress_activity</span>
        <p class="font-body-sm text-body-sm text-on-surface-variant">Confirm in your wallet, then this finishes on its own.</p>
      </div>`}
    </div>`;
}

function renderDeal(){
  const d = state.deal;
  const isPayer = headerState.account && d.parties?.payer?.toLowerCase() === headerState.account;
  const isPayee = headerState.account && d.parties?.payee?.toLowerCase() === headerState.account;
  const isParty = isPayer || isPayee;

  const canCancel = isPayer && (
    d.status === 'AwaitingAcceptance' ||
    d.status === 'AwaitingFunding' ||
    d.status === 'Funded' ||
    (d.status === 'Disputed' && !d.evidence.payee_evidence)
  );
  const cancelHtml = canCancel ? `
    <div class="bg-surface-container border border-error/20 rounded-xl p-6">
      <p class="font-body-sm text-body-sm text-on-surface-variant mb-4">Made this by mistake, or settling outside the contract instead? This is available until the payee responds to a dispute, not after.</p>
      <button id="cancelBtn" ${(state.loading||state.resolving)?'disabled':''} class="border border-error/50 text-error font-label-caps text-label-caps px-6 py-3 rounded hover:bg-error/10 transition-all flex items-center gap-2 disabled:opacity-50">
        ${state.loading ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Cancelling&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">cancel</span> Cancel this deal'}
      </button>
    </div>` : '';

  let actionHtml = '';

  if(d.status === 'AwaitingAcceptance'){
    actionHtml = isPayee ? `
      <div class="bg-surface-container border border-secondary/20 rounded-xl p-6 md:p-8">
        <h2 class="font-headline-md text-headline-md text-on-surface mb-2">You've been named as payee</h2>
        <p class="font-body-sm text-body-sm text-on-surface-variant mb-6">Read the terms above carefully. Accepting means you agree these are what you'll be judged against if there's ever a dispute. The payer can only fund the escrow once you've accepted.</p>
        <button id="acceptBtn" ${(state.loading||state.resolving)?'disabled':''} class="bg-secondary text-on-secondary font-label-caps text-label-caps px-8 py-4 rounded shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-110 transition-all flex items-center gap-2 disabled:opacity-50">
          ${state.loading ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Accepting&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">handshake</span> Accept these terms'}
        </button>
      </div>` : `<div class="bg-surface-container border border-white/5 rounded-xl p-6"><p class="font-body-sm text-body-sm text-on-surface-variant">Waiting on the payee to accept these terms before this can be funded.</p></div>`;
  }

  if(d.status === 'AwaitingFunding'){
    actionHtml = isPayer ? `
      <div class="bg-surface-container border border-primary/20 rounded-xl p-6 md:p-8">
        <h2 class="font-headline-md text-headline-md text-on-surface mb-2">Fund this escrow</h2>
        <p class="font-body-sm text-body-sm text-on-surface-variant mb-6">One transaction, locks the amount in until it's settled.</p>
        <label class="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider mb-2" for="fundAmt">Amount</label>
        <div class="relative mb-6">
          <input id="fundAmt" placeholder="100" class="w-full bg-surface-container-low border-0 border-b-2 border-white/10 text-on-surface font-code-md text-code-md px-4 py-4 rounded-t focus:ring-0 focus:border-primary transition-colors text-right pr-16 disabled:opacity-60" />
          <div class="absolute right-4 top-1/2 -translate-y-1/2 font-label-caps text-label-caps text-primary">GEN</div>
        </div>
        <button id="fundBtn" ${(state.loading||state.resolving)?'disabled':''} class="w-full bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-110 transition-all flex items-center justify-center gap-2 disabled:opacity-50">
          ${state.loading ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Sending&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">wallet</span> Fund escrow'}
        </button>
      </div>` : `<div class="bg-surface-container border border-white/5 rounded-xl p-6"><p class="font-body-sm text-body-sm text-on-surface-variant">Waiting on the payer to fund this escrow.</p></div>`;
  }

  if(d.status === 'Funded'){
    actionHtml = `
      ${isPayer ? `<div class="bg-surface-container border border-primary/20 rounded-xl p-6 md:p-8">
        <h2 class="font-headline-md text-headline-md text-on-surface mb-2">Everything as agreed?</h2>
        <p class="font-body-sm text-body-sm text-on-surface-variant mb-6">This releases the full balance to the payee immediately. No dispute, no AI involved.</p>
        <button id="confirmBtn" ${(state.loading||state.resolving)?'disabled':''} class="bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-110 transition-all flex items-center gap-2 disabled:opacity-50">
          ${state.loading ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Releasing&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">verified</span> Mark complete &amp; release funds'}
        </button>
      </div>` : ''}
      ${isParty ? evidenceFormHtml('Something not right? File your side.', (isPayer && d.evidence.payer_evidence_locked === 'true') || (isPayee && d.evidence.payee_evidence_locked === 'true')) : ''}
    `;
  }

  if(d.status === 'Disputed'){
    const bothIn = d.evidence.payer_evidence && d.evidence.payee_evidence;
    const windowPassed = !timeRemainingInWindow(d.disputeOpenedAt);
    // Has THIS user already filed their own side?
    const mineIn = (isPayer && d.evidence.payer_evidence) || (isPayee && d.evidence.payee_evidence);
    // Resolution can only actually succeed once both sides are in, or the window has passed.
    // And we only offer it to a party who's already done their part -- otherwise their
    // real next step is filing evidence, and showing a resolution button just invites a
    // transaction that the contract will (correctly) reject.
    const canResolve = isParty && mineIn && (bothIn || windowPassed);
    let statusMsg;
    if(bothIn){
      statusMsg = 'Both sides have responded &mdash; ready to resolve.';
    } else {
      const respondedSide = d.evidence.payer_evidence ? 'payer' : 'payee';
      const waitingOnSide = respondedSide === 'payer' ? 'payee' : 'payer';
      const remaining = timeRemainingInWindow(d.disputeOpenedAt);
      statusMsg = remaining
        ? `Only the ${respondedSide} has responded so far. Needs either the ${waitingOnSide} to respond too, or ${remaining} left before it can run on one side's evidence alone.`
        : `Only the ${respondedSide} has responded, but the 24-hour window has passed &mdash; ready to resolve on their evidence alone.`;
    }
    actionHtml = `
      <div class="bg-surface-container border border-white/5 rounded-xl p-6">
        <h2 class="font-headline-md text-headline-md text-on-surface mb-2">Dispute open</h2>
        <p class="font-body-sm text-body-sm text-on-surface-variant mb-4">${statusMsg}</p>
        ${canResolve ? `<button id="resolveBtn" ${(state.loading||state.resolving)?'disabled':''} class="bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] hover:brightness-110 transition-all flex items-center gap-2 disabled:opacity-50">
          ${state.resolving ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Requesting&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">gavel</span> Attempt resolution'}
        </button>` : ''}
      </div>
      ${isParty ? evidenceFormHtml('File your side', (isPayer && d.evidence.payer_evidence_locked === 'true') || (isPayee && d.evidence.payee_evidence_locked === 'true')) : ''}
    `;
  }

  if(d.status === 'Resolved' || d.status === 'Released' || d.status === 'Cancelled'){
    actionHtml = '';
  }

  actionHtml += cancelHtml;

  const heading = d.status === 'Cancelled' ? 'Deal cancelled'
    : d.status === 'Released' || (d.status === 'Resolved' && d.ruling.payer_refund_percent == 0) ? 'Settled in the payee\u2019s favor'
    : d.status === 'Resolved' ? 'Case resolved'
    : d.status === 'Disputed' ? 'In dispute'
    : 'Escrow filed';

  app.innerHTML = `
    <div class="max-w-3xl mx-auto py-12 flex flex-col gap-6">
      <div class="flex items-center justify-between">
        <span class="font-code-md text-code-md text-on-surface-variant">Case ${short(state.dealAddress)}</span>
        <button id="refreshBtn" class="font-label-caps text-label-caps text-primary hover:underline flex items-center gap-1">
          <span class="material-symbols-outlined text-sm" aria-hidden="true">refresh</span> Refresh
        </button>
      </div>
      <h1 class="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface flex items-center gap-3 flex-wrap">${heading}${youPill(headerState.account, d.parties)}</h1>

      ${ledgerHtml(d.status)}

      <div class="bg-surface-container border border-white/5 rounded-xl p-6">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div><p class="font-label-caps text-label-caps text-on-surface-variant mb-1">Payer</p><p class="font-code-md text-code-md text-on-surface">${short(d.parties.payer)}</p></div>
          <div><p class="font-label-caps text-label-caps text-on-surface-variant mb-1">Payee</p><p class="font-code-md text-code-md text-on-surface">${short(d.parties.payee)}</p></div>
          <div><p class="font-label-caps text-label-caps text-on-surface-variant mb-1">Held in escrow</p><p class="font-code-md text-code-md text-primary">${weiToGen(d.balance)} GEN</p></div>
          <div><p class="font-label-caps text-label-caps text-on-surface-variant mb-1">Status</p><p class="font-code-md text-code-md text-on-surface">${d.status}</p></div>
        </div>
        <p class="font-label-caps text-label-caps text-on-surface-variant mb-2">Terms</p>
        <p class="font-body-md text-body-md text-on-surface leading-relaxed">${escapeHtml(d.terms)}</p>
      </div>

      ${(d.status==='Disputed' || d.status==='Resolved') ? evidenceViewHtml(d) : ''}

      ${d.status==='Resolved' && !state.resolving ? verdictHtml(d.ruling) : ''}
      ${state.resolving ? consensusHtml() : ''}

      ${actionHtml}

      <p class="font-body-sm text-body-sm text-on-surface-variant text-center">Share this page's link with the other party &mdash; the deal lives at this address either way.<br/><a href="${window.location.pathname}" class="text-primary hover:underline">Start a new escrow</a></p>
    </div>
  `;

  document.getElementById('fundBtn')?.addEventListener('click', ()=>{
    const amt = document.getElementById('fundAmt').value.trim();
    if(!amt || Number(amt) <= 0){ toast('Enter an amount greater than 0', 'err'); return; }
    fundDeal(amt);
  });
  document.getElementById('acceptBtn')?.addEventListener('click', acceptDeal);
  document.getElementById('confirmBtn')?.addEventListener('click', confirmComplete);
  document.getElementById('cancelBtn')?.addEventListener('click', cancelDeal);
  document.getElementById('resolveBtn')?.addEventListener('click', resolveDispute);
  document.getElementById('refreshBtn')?.addEventListener('click', ()=> loadDeal(state.dealAddress));
  document.getElementById('evSubmitBtn')?.addEventListener('click', ()=>{
    const text = document.getElementById('evText').value.trim();
    const url = document.getElementById('evUrl').value.trim();
    if(!text){ toast('Describe what happened', 'err'); return; }
    submitEvidence(text, url);
  });
}

function evidenceFormHtml(heading, alreadyLocked){
  if(alreadyLocked){
    return `
      <div class="bg-surface-container border border-white/5 rounded-xl p-6">
        <div class="flex items-center gap-3">
          <span class="material-symbols-outlined text-secondary" aria-hidden="true">lock</span>
          <div>
            <p class="font-body-sm text-body-sm text-on-surface">Your evidence is in and locked.</p>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Each side gets one submission, final once made, so neither party can revise after seeing the other's. Yours is recorded.</p>
          </div>
        </div>
      </div>`;
  }
  return `
    <div class="bg-surface-container border border-white/5 rounded-xl p-6">
      <h2 class="font-headline-md text-headline-md text-on-surface mb-2">${heading}</h2>
      <p class="font-body-sm text-body-sm text-on-surface-variant mb-4">One submission each, and it locks once sent &mdash; you can't edit it afterward, so say what you need to the first time.</p>
      <div class="space-y-4">
        <div class="space-y-2">
          <label class="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider" for="evText">What happened</label>
          <textarea id="evText" rows="4" placeholder="Describe your side, plainly" class="w-full bg-surface-container-low text-on-surface font-body-md text-body-md rounded px-4 py-4 border-b-2 border-transparent focus:border-primary focus:outline-none placeholder:text-outline-variant resize-y transition-colors disabled:opacity-60"></textarea>
        </div>
        <div class="space-y-2">
          <label class="block font-label-caps text-label-caps text-on-surface-variant uppercase tracking-wider" for="evUrl">Supporting link (optional)</label>
          <div class="relative">
            <span class="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline-variant text-lg" aria-hidden="true">link</span>
            <input id="evUrl" placeholder="https://..." class="w-full bg-surface-container-low text-on-surface font-code-md text-code-md rounded py-3 pr-4 pl-12 border-b-2 border-transparent focus:border-primary focus:outline-none placeholder:text-outline-variant transition-colors disabled:opacity-60" />
          </div>
        </div>
      </div>
      <button id="evSubmitBtn" ${(state.loading||state.resolving)?'disabled':''} class="mt-6 border border-primary text-primary font-label-caps text-label-caps px-6 py-3 rounded hover:bg-primary/5 transition-all flex items-center gap-2 disabled:opacity-50">
        ${state.loading ? '<span class="material-symbols-outlined animate-spin text-lg" aria-hidden="true">progress_activity</span> Submitting&hellip;' : '<span class="material-symbols-outlined text-lg" aria-hidden="true">upload_file</span> Submit evidence'}
      </button>
    </div>`;
}

function evidenceViewHtml(d){
  const side = (label, text, url, isPayerSide) => `
    <div class="bg-surface-container-low border border-white/5 rounded-lg overflow-hidden">
      <div class="px-5 py-4 border-b border-white/5 flex items-center gap-3">
        <div class="w-7 h-7 rounded-full flex items-center justify-center ${isPayerSide ? 'bg-surface-variant' : 'bg-secondary-container/20 border border-secondary/30'}">
          <span class="material-symbols-outlined text-[16px] ${isPayerSide ? 'text-outline' : 'text-secondary'}" aria-hidden="true">${isPayerSide ? 'account_balance_wallet' : 'person'}</span>
        </div>
        <span class="font-label-caps text-label-caps ${isPayerSide ? 'text-on-surface' : 'text-secondary'} uppercase">${label}</span>
      </div>
      <div class="p-5">
        ${text ? `<p class="font-body-sm text-body-sm text-on-surface leading-relaxed mb-3">${escapeHtml(text)}</p>` : `<p class="font-body-sm text-body-sm text-on-surface-variant italic">No evidence submitted</p>`}
        ${(() => { const safe = safeUrl(url); return safe
          ? `<a href="${escapeAttr(safe)}" target="_blank" rel="noopener" class="font-code-md text-code-md text-primary hover:underline break-all">${escapeHtml(safe)}</a>`
          : url ? `<span class="font-code-md text-code-md text-on-surface-variant break-all">${escapeHtml(url)}</span>` : ''; })()}
      </div>
    </div>`;
  return `<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    ${side('Payer', d.evidence.payer_evidence, d.evidence.payer_evidence_url, true)}
    ${side('Payee', d.evidence.payee_evidence, d.evidence.payee_evidence_url, false)}
  </div>`;
}

function verdictHtml(ruling){
  const pct = Number(ruling.payer_refund_percent);
  return `
    <div class="bg-surface-container rounded-xl border border-white/5 p-6 md:p-8">
      <div class="flex flex-col items-center text-center mb-6">
        <div class="font-headline-lg text-headline-lg text-on-surface">${pct}<span class="text-primary">%</span></div>
        <p class="font-label-caps text-label-caps text-on-surface-variant uppercase mt-1">Refunded to payer</p>
      </div>
      <p class="font-body-md text-body-md text-on-surface-variant leading-relaxed">${escapeHtml(ruling.reasoning)}</p>
    </div>`;
}

function consensusHtml(){
  const elapsedMs = state.resolvingStartedAt ? Date.now() - state.resolvingStartedAt : 0;
  const elapsedMin = elapsedMs / 60000;
  const dotsLit = elapsedMs < 2000 ? Math.min(5, Math.floor(elapsedMs / 340) + 1) : 5;

  let statusMsg;
  if(elapsedMin < 0.5){
    statusMsg = 'Independent validators are reading the evidence&hellip;';
  } else if(elapsedMin < 2){
    statusMsg = 'Checking whether independent readings agree&hellip;';
  } else if(elapsedMin < 8){
    statusMsg = `Still working through consensus, ${Math.round(elapsedMin)} minute${Math.round(elapsedMin)===1?'':'s'} so far &mdash; this can genuinely take a few minutes.`;
  } else {
    statusMsg = `Still going after ${Math.round(elapsedMin)} minutes. If validators can't reach agreement, GenLayer marks this "Undetermined" rather than forcing a result, and this button will become available to try again once that happens. Safe to leave this page open, or come back later, nothing is lost either way.`;
  }

  return `<div class="bg-surface-container rounded-xl border border-white/5 p-8 flex flex-col items-center gap-6">
    <div class="flex gap-3" id="readers">${Array.from({length:5}).map((_,i)=>`<span class="w-3 h-3 rounded-full transition-all ${i < dotsLit ? 'bg-primary shadow-[0_0_8px_rgba(219,252,255,0.5)]' : 'bg-surface-container-highest border border-white/10'}"></span>`).join('')}</div>
    <p class="font-body-sm text-body-sm text-on-surface-variant text-center max-w-md">${statusMsg}</p>
  </div>`;
}

/* ---------------------------------------------------------------------
   Boot
--------------------------------------------------------------------- */
// header.js handles wallet reconnect and its own button independently;
// this just needs to know when that happens, to re-render deal-specific
// UI that depends on which account is connected (isPayer/isPayee, etc).
window.addEventListener('header:wallet-changed', () => { if(!state.actionPending) render(); syncOnChainDeals(); });
window.addEventListener('header:tick', () => {
  const tag = document.activeElement?.tagName;
  if(tag === 'INPUT' || tag === 'TEXTAREA') return; // don't blow away what someone's mid-typing just because a clock ticked
  if(state.actionPending) return; // a transaction is genuinely in flight -- a full re-render right now would wipe the button's loading state and any input next to it, even though focus already moved to the button itself
  render();
});

(function boot(){
  const params = new URLSearchParams(window.location.search);
  const deal = params.get('deal');
  if(deal && /^0x[a-fA-F0-9]{40}$/.test(deal)){
    state.dealAddress = deal;
    loadDeal(deal);
  } else {
    render();
  }
})();
