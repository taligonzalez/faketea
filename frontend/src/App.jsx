import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from './hooks/LanguageContext.jsx';
import { SimpleViewProvider } from './hooks/SimpleViewContext.jsx';
import { ProfileProvider } from './hooks/ProfileContext.jsx';

import Portal from './screens/Portal.jsx';

import Cashier from './screens/cashier/Cashier.jsx';
import CashierAddItem from './screens/cashier/AddItem.jsx';
import TipScreen from './screens/cashier/TipScreen.jsx';
import CancelOrder from './screens/cashier/CancelOrder.jsx';
import CancelComplete from './screens/cashier/CancelComplete.jsx';
import CompleteOrderConfirmation from './screens/kitchen/CompleteOrderConfirmation.jsx';
import CashierPayment from './screens/cashier/CashierPayment.jsx';
import CashierFinished from './screens/cashier/CashierFinished.jsx';

import Kiosk from './screens/kiosk/Kiosk.jsx';
import CartScreen from './screens/kiosk/CartScreen.jsx';
import PaymentScreen from './screens/kiosk/PaymentScreen.jsx';
import Finished from './screens/kiosk/Finished.jsx';
import KioskTip from './screens/kiosk/KioskTip.jsx';

import Manager from './screens/manager/Manager.jsx';
import OrderHistory from './screens/manager/OrderHistory.jsx';
import XReport from './screens/manager/XReport.jsx';
import SalesReport from './screens/manager/SalesReport.jsx';
import Employees from './screens/manager/Employees.jsx';
import AddEmployee from './screens/manager/AddEmployee.jsx';
import EditMenuItems from './screens/manager/EditMenuItems.jsx';
import EditInventory from './screens/manager/EditInventory.jsx';
import ChangeItem from './screens/manager/ChangeItem.jsx';
import AddInventoryItem from './screens/manager/AddInventoryItem.jsx';
import AddDrink from './screens/manager/AddDrink.jsx';
import AddTopping from './screens/manager/AddTopping.jsx';

import Kitchen from './screens/kitchen/Kitchen.jsx';

import RewardsMenu from './screens/rewards/RewardsMenu.jsx';
import RewardsManager from './screens/manager/RewardsManager.jsx';
import AddProfile from './screens/rewards/AddProfile.jsx';
import AddProfileManager from './screens/manager/AddProfileManager.jsx'
import AddReward from './screens/rewards/AddReward.jsx';
import ProfilePopUp from './screens/rewards/ProfilePopUp.jsx';

// Wraps the kiosk flow so the selected language and simplified-view setting are shared across kiosk pages
// and reset when the user leaves the kiosk
// function CashierLayout() {
//   return (
//     <ProfileProvider>
//       <LanguageProvider>
//         <SimpleViewProvider>
//           <Outlet />
//         </SimpleViewProvider>
//       </LanguageProvider>
//     </ProfileProvider>
//   );
// }

// function KioskLayout() {
//   return (
//     <ProfileProvider>
//       <LanguageProvider>
//         <SimpleViewProvider>
//           <Outlet />
//         </SimpleViewProvider>
//       </LanguageProvider>
//     </ProfileProvider>
//   );
// }

// function RewardsLayout() {
//   return (
//     <ProfileProvider>
//       <LanguageProvider>
//         <SimpleViewProvider>
//           <Outlet />
//         </SimpleViewProvider>
//       </LanguageProvider>
//     </ProfileProvider>
//   );
// }
// Shared layout for Cashier, Kiosk, and Rewards flows
function OrderFlowLayout() {
  return (
    <ProfileProvider>
      <LanguageProvider>
        <SimpleViewProvider>
          <Outlet />
        </SimpleViewProvider>
      </LanguageProvider>
    </ProfileProvider>
  );
}

function RewardsManagerLayout() {
  return (
    <ProfileProvider>
      <LanguageProvider>
        <Outlet />
      </LanguageProvider>
    </ProfileProvider>
  );
}

function RequireManager(){
  if (localStorage.getItem('manager')!== 'true'){
    return <Navigate to="/" replace />;
  }
  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Portal />} />

      {/* Cashier */}
      {/* CashierLayout */}
      <Route element={<OrderFlowLayout />}>
        <Route path="/cashier" element={<Cashier />} />
        <Route path="/cashier/add-item" element={<CashierAddItem />} />
        <Route path="/cashier/tip" element={<TipScreen />} />
        <Route path="/cancel-order" element={<CancelOrder />} />
        <Route path="/cancel-complete" element={<CancelComplete />} />
        <Route path="/cashier/payment" element={<CashierPayment />} />
        <Route path="/cashier/finished" element={<CashierFinished />} />
      {/* </Route> */}

      {/* Customer kiosk + payment */}
      {/* <Route element={<KioskLayout />}> */}
        <Route path="/kiosk" element={<Kiosk />} />
        <Route path="/kiosk/cart" element={<CartScreen />} />
        <Route path="/payment" element={<PaymentScreen />} />
        <Route path="/payment/finished" element={<Finished />} />
        <Route path="/kiosk/kiosktip" element={<KioskTip />} />
      {/* </Route> */}

      {/* Rewards display */}
      {/* <Route element={<RewardsLayout />}> */}
        <Route path="/rewards/add-reward" element={<AddReward />} />
        <Route path="/rewards/rewards-menu" element={<RewardsMenu />} />
        <Route path="/rewards/add-profile" element={<AddProfile />} />
        <Route path="/rewards/profile-popup" element={<ProfilePopUp />} />
      </Route>

      
      {/* Manager */}
      <Route element={<RequireManager />}>
        <Route path="/manager" element={<Manager />} />
        <Route path="/manager/orders" element={<OrderHistory />} />
        <Route path="/manager/x-report" element={<XReport />} />
        <Route path="/manager/sales-report" element={<SalesReport />} />
        <Route path="/manager/employees" element={<Employees />} />
        <Route path="/manager/rewards" element={<RewardsManager />} />
        <Route path="/manager/add-profile-manager" element={<AddProfileManager />} />
        <Route path="/manager/employees/add" element={<AddEmployee />} />
        <Route path="/manager/menu" element={<EditMenuItems />} />
        <Route path="/manager/inventory" element={<EditInventory />} />
        <Route path="/manager/change-item" element={<ChangeItem />} />
        <Route path="/manager/inventory/add" element={<AddInventoryItem />} />
        <Route path="/manager/menu/add-drink" element={<AddDrink />} />
        <Route path="/manager/menu/add-topping" element={<AddTopping />} />
      </Route>

      {/* Kitchen display */}
      <Route path="/kitchen" element={<Kitchen />} />
      <Route path="/complete-order" element={<CompleteOrderConfirmation />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}