import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { BottomNav, type NavTab } from './components/BottomNav';
import { MicHome } from './components/MicHome';
import { NewParchiEditor } from './components/NewParchiEditor';
import { OnboardingSetup } from './components/OnboardingSetup';
import { ParchiHistory } from './components/ParchiHistory';
import { ParchiPreview } from './components/ParchiPreview';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import { VoiceListening } from './components/VoiceListening';
import { WelcomeIntro } from './components/WelcomeIntro';
import { db, getNextBillNumber, getTodayDateStr, upsertSavedItem } from './db/dexie';
import type { Language, Parchi, ParchiItem, PaymentStatus, Shop } from './types';
import { seedDemoShop } from './utils/demoSeed';
import { syncPendingToNeon } from './utils/sync';

type OnboardingStep = 'splash' | 'welcome' | 'setup-new' | 'setup-restore';
type BillingView = 'mic-home' | 'voice' | 'editor' | 'preview';

export function App() {
  const shops = useLiveQuery(() => db.shops.toArray(), []);
  const activeShop: Shop | undefined = shops?.[0];

  const [lang, setLang] = useState<Language>('hi');
  const [onboardingStep, setOnboardingStep] = useState<OnboardingStep>('splash');
  const [activeTab, setActiveTab] = useState<NavTab>('new');
  const [billingView, setBillingView] = useState<BillingView>('mic-home');
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  // Active draft bill state
  const [editingBillId, setEditingBillId] = useState<string | null>(null);
  const [draftBillNumber, setDraftBillNumber] = useState<number>(101);
  const [draftItems, setDraftItems] = useState<ParchiItem[]>([]);
  const [draftPayment, setDraftPayment] = useState<PaymentStatus>('paid_cash');
  const [draftCustomerName, setDraftCustomerName] = useState('');
  const [draftCustomerPhone, setDraftCustomerPhone] = useState('');
  const [previewBill, setPreviewBill] = useState<Parchi | null>(null);

  // Sync language from persisted shop
  useEffect(() => {
    if (activeShop?.language) {
      setLang(activeShop.language);
    }
  }, [activeShop?.language]);

  // Online/offline listeners + auto background sync
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (activeShop) {
        syncPendingToNeon(activeShop.shop_code).catch(() => {});
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [activeShop]);

  // Keep next bill number fresh when starting a new draft
  useEffect(() => {
    if (activeShop && !editingBillId) {
      getNextBillNumber(activeShop.shop_code).then(setDraftBillNumber);
    }
  }, [activeShop, editingBillId, billingView]);

  const allParchis =
    useLiveQuery(
      () =>
        activeShop
          ? db.parchis
              .where('shop_code')
              .equals(activeShop.shop_code)
              .filter((p) => !p.is_deleted)
              .reverse()
              .sortBy('bill_number')
          : [],
      [activeShop?.shop_code]
    ) || [];

  const savedBills = allParchis.filter((p) => !p.is_held);
  const heldBills = allParchis.filter((p) => Boolean(p.is_held));
  const pendingSyncCount = savedBills.filter((p) => p.sync_status === 'pending').length;

  const savedItems =
    useLiveQuery(
      () =>
        activeShop
          ? db.saved_items.where('shop_code').equals(activeShop.shop_code).reverse().sortBy('usage_count')
          : [],
      [activeShop?.shop_code]
    ) || [];

  const handleToggleLang = async () => {
    const next: Language = lang === 'hi' ? 'en' : 'hi';
    setLang(next);
    if (activeShop) {
      await db.shops.update(activeShop.id, { language: next, updated_at: new Date().toISOString() });
    }
  };

  const resetDraft = async () => {
    setEditingBillId(null);
    setDraftItems([]);
    setDraftPayment('paid_cash');
    setDraftCustomerName('');
    setDraftCustomerPhone('');
    setPreviewBill(null);
    if (activeShop) {
      setDraftBillNumber(await getNextBillNumber(activeShop.shop_code));
    }
  };

  const persistDraft = async (isHeld: boolean): Promise<Parchi | null> => {
    if (!activeShop || draftItems.length === 0) return null;
    const now = new Date().toISOString();
    const totalAmount = draftItems.reduce((sum, it) => sum + it.total, 0);

    const bill: Parchi = {
      id: editingBillId || crypto.randomUUID(),
      shop_code: activeShop.shop_code,
      bill_number: draftBillNumber,
      bill_date: getTodayDateStr(),
      customer_name: draftCustomerName.trim() || undefined,
      customer_phone: draftCustomerPhone.trim() || undefined,
      items: draftItems,
      total_amount: Math.round(totalAmount),
      payment_status: draftPayment,
      is_held: isHeld,
      is_deleted: false,
      sync_status: 'pending',
      created_at: now,
      updated_at: now,
    };

    await db.parchis.put(bill);
    if (!isHeld) {
      for (const item of draftItems) {
        await upsertSavedItem(activeShop.shop_code, item.name, item.qty, item.total);
      }
      if (isOnline) {
        syncPendingToNeon(activeShop.shop_code).catch(() => {});
      }
    }
    return bill;
  };

  // Loading state while Dexie initializes
  if (shops === undefined) {
    return (
      <div className="min-h-screen max-w-[390px] mx-auto bg-light-primary flex items-center justify-center text-light-on-primary font-headline text-headline-md">
        MeraParcha...
      </div>
    );
  }

  // Onboarding Flow when no shop exists locally
  if (!activeShop) {
    if (onboardingStep === 'splash') {
      return <SplashScreen lang={lang} onContinue={() => setOnboardingStep('welcome')} />;
    }
    if (onboardingStep === 'welcome') {
      return (
        <WelcomeIntro
          lang={lang}
          onToggleLang={handleToggleLang}
          onStartNew={() => setOnboardingStep('setup-new')}
          onRestore={() => setOnboardingStep('setup-restore')}
          onTryDemo={async () => {
            await seedDemoShop(lang);
            setActiveTab('new');
            setBillingView('mic-home');
          }}
        />
      );
    }
    return (
      <OnboardingSetup
        lang={lang}
        initialMode={onboardingStep === 'setup-restore' ? 'restore' : 'new'}
        onToggleLang={handleToggleLang}
        onComplete={() => {
          setActiveTab('new');
          setBillingView('mic-home');
        }}
      />
    );
  }

  const handleMarkPaid = async (billId: string) => {
    await db.parchis.update(billId, {
      payment_status: 'paid_cash',
      sync_status: 'pending',
      updated_at: new Date().toISOString(),
    });
    if (isOnline) {
      syncPendingToNeon(activeShop.shop_code).catch(() => {});
    }
  };

  const handleDeleteBill = async (billId: string) => {
    await db.parchis.update(billId, {
      is_deleted: true,
      sync_status: 'pending',
      updated_at: new Date().toISOString(),
    });
    if (isOnline) {
      syncPendingToNeon(activeShop.shop_code).catch(() => {});
    }
  };

  const handleResumeHeld = (bill: Parchi) => {
    setEditingBillId(bill.id);
    setDraftBillNumber(bill.bill_number);
    setDraftItems(bill.items);
    setDraftPayment(bill.payment_status);
    setDraftCustomerName(bill.customer_name || '');
    setDraftCustomerPhone(bill.customer_phone || '');
    setActiveTab('new');
    setBillingView('editor');
  };

  const showBottomNav = !(activeTab === 'new' && (billingView === 'voice' || billingView === 'preview'));

  return (
    <div className="bg-light-surface min-h-screen">
      {activeTab === 'new' && billingView === 'mic-home' && (
        <MicHome
          shop={activeShop}
          lang={lang}
          isOnline={isOnline}
          onToggleLang={handleToggleLang}
          onStartVoice={() => setBillingView('voice')}
          onWriteManual={() => setBillingView('editor')}
        />
      )}

      {activeTab === 'new' && billingView === 'voice' && (
        <VoiceListening
          shop={activeShop}
          lang={lang}
          billNumber={draftBillNumber}
          savedItems={savedItems}
          existingItems={draftItems}
          onCancel={() => setBillingView(draftItems.length > 0 ? 'editor' : 'mic-home')}
          onFinish={(newItems) => {
            if (newItems.length > 0) {
              setDraftItems((prev) => [...prev, ...newItems]);
            }
            setBillingView('editor');
          }}
        />
      )}

      {activeTab === 'new' && billingView === 'editor' && (
        <NewParchiEditor
          shop={activeShop}
          lang={lang}
          billNumber={draftBillNumber}
          items={draftItems}
          paymentStatus={draftPayment}
          customerName={draftCustomerName}
          customerPhone={draftCustomerPhone}
          savedItems={savedItems}
          heldBills={heldBills}
          isOnline={isOnline}
          onToggleLang={handleToggleLang}
          onChangeItems={setDraftItems}
          onChangePayment={setDraftPayment}
          onChangeCustomer={(name, phone) => {
            setDraftCustomerName(name);
            setDraftCustomerPhone(phone);
          }}
          onHoldBill={async () => {
            await persistDraft(true);
            await resetDraft();
            setBillingView('mic-home');
          }}
          onResumeBill={handleResumeHeld}
          onOpenVoice={() => setBillingView('voice')}
          onPreview={async () => {
            const saved = await persistDraft(false);
            if (saved) {
              setEditingBillId(saved.id);
              setPreviewBill(saved);
              setBillingView('preview');
            }
          }}
        />
      )}

      {activeTab === 'new' && billingView === 'preview' && previewBill && (
        <ParchiPreview
          parchi={previewBill}
          shop={activeShop}
          lang={lang}
          onBackEdit={() => setBillingView('editor')}
          onNewBill={async () => {
            await resetDraft();
            setBillingView('mic-home');
          }}
          onSaveOnly={async () => {
            await resetDraft();
            setActiveTab('history');
            setBillingView('mic-home');
          }}
        />
      )}

      {activeTab === 'history' && (
        <ParchiHistory
          shop={activeShop}
          lang={lang}
          bills={savedBills}
          heldBills={heldBills}
          onViewBill={(bill) => {
            setPreviewBill(bill);
            setEditingBillId(bill.id);
            setDraftBillNumber(bill.bill_number);
            setDraftItems(bill.items);
            setDraftPayment(bill.payment_status);
            setDraftCustomerName(bill.customer_name || '');
            setDraftCustomerPhone(bill.customer_phone || '');
            setActiveTab('new');
            setBillingView('preview');
          }}
          onEditBill={handleResumeHeld}
          onMarkPaid={handleMarkPaid}
          onDeleteBill={handleDeleteBill}
          onResumeHeld={handleResumeHeld}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsScreen
          shop={activeShop}
          lang={lang}
          pendingCount={pendingSyncCount}
          isOnline={isOnline}
          onUpdateShop={(updated) => setLang(updated.language)}
          onResetShop={async () => {
            await db.transaction('rw', db.shops, db.parchis, db.saved_items, async () => {
              await db.shops.clear();
              await db.parchis.clear();
              await db.saved_items.clear();
            });
            setOnboardingStep('welcome');
          }}
        />
      )}

      {showBottomNav && (
        <BottomNav
          activeTab={activeTab}
          lang={lang}
          onSelect={(tab) => {
            setActiveTab(tab);
            if (tab === 'new' && billingView === 'preview') {
              setBillingView('mic-home');
            }
          }}
        />
      )}
    </div>
  );
}

export default App;
