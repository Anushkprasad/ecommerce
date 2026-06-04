import {
  createBrowserRouter,
  Outlet,
  RouterProvider,
} from "react-router-dom";

import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ProductDetails from "./pages/ProductDetails";
import Cart from "./pages/Cart";
import CheckoutAddress from "./pages/CheckoutAddress";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess.jsx";

import ProductList from "./admin/ProductList";
import AddProduct from "./admin/AddProduct";
import EditProduct from "./admin/EditProduct";
import History from "./pages/History";

function Layout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/product/:id",
        element: <ProductDetails />,
      },
      {
        path: "/history",
        element: <History />,
      },
      {
        path: "/cart",
        element: <Cart />,
      },
      {
        path: "/checkout-address",
        element: <CheckoutAddress />,
      },
      {
        path: "/checkout",
        element: <Checkout />,
      },
      {
        path: "/order-success/:id",
        element: <OrderSuccess />,
      },
    ],
  },

  // Admin Routes
  {
    path: "/admin/products",
    element: <ProductList />,
  },
  {
    path: "/admin/products/add",
    element: <AddProduct />,
  },
  {
    path: "/admin/products/edit/:id",
    element: <EditProduct />,
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}