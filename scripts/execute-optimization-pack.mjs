import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const ps = 'Add-Type -AssemblyName System.Security; $enc=[Convert]::FromBase64String([Console]::In.ReadToEnd()); $plain=[Security.Cryptography.ProtectedData]::Unprotect($enc,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser); [Console]::Out.Write([Text.Encoding]::UTF8.GetString($plain))';
const dpapiContent = readFileSync('scratch/google-ads-tokens.dpapi', 'utf8');
const decrypted = execSync('powershell -NoProfile -Command "' + ps + '"', { input: dpapiContent, encoding: 'utf8' });
const creds = JSON.parse(decrypted);

const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({
    client_id: creds.client_id,
    client_secret: creds.client_secret,
    refresh_token: creds.refresh_token,
    grant_type: 'refresh_token'
  })
});
const tokenData = await tokenRes.json();
const customer = '8036363782';

console.log('🚀 Démarrage de l\'application du pack d\'optimisation Google Ads...');

const mutateOperations = [];

// ==============================================================================
// 1. REALLOCATION DU BUDGET : -7$/jour sur NTE, +7$/jour sur JP Endfield
// ==============================================================================
// Budget NTE (15930235161) : 20$ -> 13$
mutateOperations.push({
  campaignBudgetOperation: {
    update: {
      resourceName: `customers/${customer}/campaignBudgets/15930235161`,
      amountMicros: '13000000'
    },
    updateMask: 'amount_micros'
  }
});

// Budget JP Endfield (15924856028) : 15$ -> 22$
mutateOperations.push({
  campaignBudgetOperation: {
    update: {
      resourceName: `customers/${customer}/campaignBudgets/15924856028`,
      amountMicros: '22000000'
    },
    updateMask: 'amount_micros'
  }
});

// ==============================================================================
// 2. MOTS-CLÉS NÉGATIFS (SPÉCIFICATIONS TECHNIQUES / INFORMATIFS)
// ==============================================================================
// JP Endfield (24336506101)
const jpNegatives = [
  '推奨 スペック',
  '必要スペック',
  'ベンチマーク',
  '動作環境',
  'グラボ'
];

for (const neg of jpNegatives) {
  mutateOperations.push({
    campaignCriterionOperation: {
      create: {
        campaign: `customers/${customer}/campaigns/24336506101`,
        negative: true,
        keyword: {
          text: neg,
          matchType: 'PHRASE'
        }
      }
    }
  });
}

// NTE JP/KR/US (24330657770)
const nteNegatives = [
  '推奨 スペック',
  '動作環境',
  'requirements',
  'system requirements',
  'specs',
  'benchmark'
];

for (const neg of nteNegatives) {
  mutateOperations.push({
    campaignCriterionOperation: {
      create: {
        campaign: `customers/${customer}/campaigns/24330657770`,
        negative: true,
        keyword: {
          text: neg,
          matchType: 'PHRASE'
        }
      }
    }
  });
}

// TW/HK/MO Endfield (24368348078)
const twNegatives = [
  '電腦 配置',
  '硬體 需求',
  '配備 需求'
];

for (const neg of twNegatives) {
  mutateOperations.push({
    campaignCriterionOperation: {
      create: {
        campaign: `customers/${customer}/campaigns/24368348078`,
        negative: true,
        keyword: {
          text: neg,
          matchType: 'PHRASE'
        }
      }
    }
  });
}

// ==============================================================================
// 3. EXACT-MATCH CRITERIA POUR LES MEILLEURS TERMES DE RECHERCHE
// ==============================================================================
// [arknights endfield windows] dans Endfield_Download_PC_EN (200508790999)
mutateOperations.push({
  adGroupCriterionOperation: {
    create: {
      adGroup: `customers/${customer}/adGroups/200508790999`,
      status: 'ENABLED',
      keyword: {
        text: 'arknights endfield windows',
        matchType: 'EXACT'
      }
    }
  }
});

// [エンド フィールド ダウンロード] (avec espace) dans Windows_Start JP (201904025178)
mutateOperations.push({
  adGroupCriterionOperation: {
    create: {
      adGroup: `customers/${customer}/adGroups/201904025178`,
      status: 'ENABLED',
      keyword: {
        text: 'エンド フィールド ダウンロード',
        matchType: 'EXACT'
      }
    }
  }
});

// [終末 地 下載] (avec espace) dans Endfield_Download_ZH (202796870802)
mutateOperations.push({
  adGroupCriterionOperation: {
    create: {
      adGroup: `customers/${customer}/adGroups/202796870802`,
      status: 'ENABLED',
      keyword: {
        text: '終末 地 下載',
        matchType: 'EXACT'
      }
    }
  }
});

console.log(`Envoi de ${mutateOperations.length} opérations de mutation à Google Ads API v25...`);

const mutateRes = await fetch(`https://googleads.googleapis.com/v25/customers/${customer}/googleAds:mutate`, {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${tokenData.access_token}`,
    'developer-token': creds.developer_token,
    'login-customer-id': creds.login_customer_id || customer,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({ mutateOperations })
});

const result = await mutateRes.json();

if (result.error) {
  console.error('❌ Erreur mutation Google Ads :', JSON.stringify(result.error, null, 2));
  process.exit(1);
}

console.log('✅ Mutations appliquées avec succès !');
console.log(`Nombre de réponses reçues : ${result.mutateOperationResponses?.length || 0}`);
for (let i = 0; i < (result.mutateOperationResponses || []).length; i++) {
  const resp = result.mutateOperationResponses[i];
  console.log(`- Opération #${i + 1} :`, JSON.stringify(resp));
}
