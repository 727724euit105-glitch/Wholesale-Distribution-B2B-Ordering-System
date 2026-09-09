import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./ProtectedRoute";
import RoleRoute from "./RoleRoute";

import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Products from "../pages/Products";
import Orders from "../pages/Orders";
import Dealers from "../pages/Dealers";
import Inventory from "../pages/Inventory";
import Returns from "../pages/Returns";
import Invoices from "../pages/Invoices";
import EInvoices from "../pages/EInvoices";
import EWayBills from "../pages/EWayBills";
import Salespersons from "../pages/Salespersons";
import Beats from "../pages/Beats";
import OrderItems from "../pages/OrderItems";
import Payments from "../pages/Payments";
import Schemes from "../pages/Schemes";
import VanTrips from "../pages/VanTrips";
import Settings from "../pages/Settings";
import DealerContactForm from "../pages/DealerContactForm";

import DashboardLayout from "../layouts/DashboardLayout";

const AppRoutes = () => {
    return (
        <Routes>

            {/* ================================================= */}
            {/* LOGIN */}
            {/* ================================================= */}

            <Route
                path="/login"
                element={<Login />}
            />

            {/* ================================================= */}
            {/* ALL PROTECTED ROUTES */}
            {/* ================================================= */}

            <Route element={<ProtectedRoute />}>

                {/* ================================================= */}
                {/* DASHBOARD LAYOUT */}
                {/* ================================================= */}

                <Route element={<DashboardLayout />}>

                    {/* ================================================= */}
                    {/* DASHBOARD */}
                    {/* ================================================= */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />
                    <Route element={<RoleRoute allowedRoles={["DEALER"]} />}>
                        <Route
                            path="/contact-form"
                            element={<DealerContactForm />}
                        />
                    </Route>
                    <Route
                        path="/settings"
                        element={<Settings />}
                    />

                    {/* ================================================= */}
                    {/* ADMIN + SALESPERSON + DEALER */}
                    {/* ================================================= */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={[
                                    "ADMIN",
                                    "SALESPERSON",
                                    "DEALER",
                                ]}
                            />
                        }
                    >

                        {/* PRODUCTS */}
                        <Route
                            path="/products"
                            element={<Products />}
                        />

                        {/* ORDERS */}
                        <Route
                            path="/orders"
                            element={<Orders />}
                        />

                        {/* ORDER ITEMS */}
                        <Route
                            path="/order-items"
                            element={<OrderItems />}
                        />

                        {/* RETURNS */}
                        <Route
                            path="/returns"
                            element={<Returns />}
                        />

                        {/* PAYMENTS */}
                        <Route
                            path="/payments"
                            element={<Payments />}
                        />

                        {/* SCHEMES */}
                        <Route
                            path="/schemes"
                            element={<Schemes />}
                        />

                    </Route>

                    {/* ================================================= */}
                    {/* ADMIN + SALESPERSON */}
                    {/* ================================================= */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={[
                                    "ADMIN",
                                    "SALESPERSON",
                                ]}
                            />
                        }
                    >

                        {/* DEALERS */}
                        <Route
                            path="/dealers"
                            element={<Dealers />}
                        />

                        {/* SALES TEAM */}
                        <Route
                            path="/salespersons"
                            element={<Salespersons />}
                        />

                        {/* BEATS */}
                        <Route
                            path="/beats"
                            element={<Beats />}
                        />


                        {/* VAN TRIPS */}
                        <Route
                            path="/van-trips"
                            element={<VanTrips />}
                        />

                    </Route>

                    {/* ================================================= */}
                    {/* ADMIN ONLY */}
                    {/* ================================================= */}

                    <Route
                        element={
                            <RoleRoute
                                allowedRoles={[
                                    "ADMIN",
                                ]}
                            />
                        }
                    >

                        {/* INVENTORY */}
                        <Route
                            path="/inventory"
                            element={<Inventory />}
                        />

                        {/* INVOICES */}
                        <Route
                            path="/invoices"
                            element={<Invoices />}
                        />

                        {/* E-INVOICES */}
                        <Route
                            path="/e-invoices"
                            element={<EInvoices />}
                        />

                        {/* E-WAY BILLS */}
                        <Route
                            path="/e-way-bills"
                            element={<EWayBills />}
                        />

                    </Route>

                </Route>

            </Route>

            {/* ================================================= */}
            {/* ROOT */}
            {/* ================================================= */}

            <Route
                path="/"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

            {/* ================================================= */}
            {/* UNKNOWN ROUTES */}
            {/* ================================================= */}

            <Route
                path="*"
                element={
                    <Navigate
                        to="/dashboard"
                        replace
                    />
                }
            />

        </Routes>
    );
};

export default AppRoutes;