# Próximos passos (V1 -> V2)

1. **Domínio custom**: estrutura já existe no banco (`customDomain`) e no feature gating. Falta:
   - verificação DNS (TXT/CNAME)
   - geração de certificado SSL automático
   - roteamento por host no middleware
2. **Rate limit distribuído**: trocar `lib/rate-limit/memory.ts` por Upstash Redis ou Redis self-hosted.
3. **Dashboard UI completo**: endpoints já prontos para CRUD + billing + analytics.
4. **Jobs de limpeza**: remover eventos antigos conforme plano para reduzir custo.
