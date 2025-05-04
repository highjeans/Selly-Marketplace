import { BrowserRouter, Link, Route, Routes } from 'react-router';

import RootLayout from '@/layouts/root';

import Index from '@/pages/index';
import GDPRPolicy from '@/pages/gdpr-policy';

import Login from './pages/auth/login';
import { SignUp } from './pages/auth/signup';
import SignUpSuccess from './pages/auth/signup-success';
import SignUpActivate from './pages/auth/signup-activate';
import ForgotPassword from './pages/auth/forgot-password';
import ForgotPasswordSuccess from './pages/auth/forgot-password-success';
import Profile from './pages/profile';

import NewListing from './pages/listings/new-listing';
import EditListing from './pages/listings/edit-listing';
import { Listing } from './pages/listings/listing';
import Search from './pages/search';

import NotFound from '@/pages/not-found';
import ProtectedRoute from '@/components/ProtectedRoute';
import ListingPictures from '@/pages/listingPictures/listing-pictures';
import CreateListingPictures from '@/pages/listingPictures/create-listing-pictures';
import EditListingPictures from '@/pages/listingPictures/edit-listing-pictures';
import MessagesLayout from '@/layouts/messages';
import EmptyMessage from '@/pages/messages/empty';

import ReviewsPage from '@/pages/Reviewpage/ReviewsPage';
import NewMessage from '@/pages/messages/new';
import QueryOffers from './pages/offers/QueryOffers';
import GenKey from './pages/genkey';
import KeyInput from './pages/key-input';
import PrivateKeyRoute from './components/PrivateKeyRoute';
import Watchlist from './pages/watchlist';
import ForgotPasswordActivate from './pages/auth/forgot-password-activate';
import Admin from './pages/admin';
import Notifications from './pages/Notifications';
import Offer from './pages/offers/Offer';
import SwaggerUIPage from './pages/swagger-ui';

function Router() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RootLayout />}>
                    <Route index element={<Search />} />
                    <Route path="gdpr-policy" element={<GDPRPolicy />} />

                    <Route path="login" element={<Login />} />

                    <Route path="signup">
                        <Route index element={<SignUp />} />
                        <Route path="success" element={<SignUpSuccess />} />
                        <Route path="activate" element={<SignUpActivate />} />
                    </Route>

                    <Route path="forgot-password">
                        <Route index element={<ForgotPassword />} />
                        <Route
                            path="success"
                            element={<ForgotPasswordSuccess />}
                        />
                        <Route
                            path="activate"
                            element={<ForgotPasswordActivate />}
                        />
                    </Route>

                    {/* Offers {{{ */}
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="offers/received"
                            element={
                                <QueryOffers
                                    title="Received offers"
                                    queryKey={['offer', 'received']}
                                />
                            }
                        />
                    </Route>
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="offers/made"
                            element={
                                <QueryOffers
                                    title="Made offers"
                                    queryKey={['offer', 'made']}
                                />
                            }
                        />
                    </Route>
                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="offers"
                            element={
                                <>
                                    <h1 className="text-secondary-1 text-2xl font-bold">
                                        Offers
                                    </h1>
                                    <Link
                                        to="made"
                                        className="text-secondary-1 hover:text-primary-2 hover:underline"
                                    >
                                        Made
                                    </Link>
                                    <Link
                                        to="received"
                                        className="text-secondary-1 hover:text-primary-2 hover:underline"
                                    >
                                        Received
                                    </Link>
                                </>
                            }
                        />
                    </Route>

                    <Route element={<ProtectedRoute />}>
                        <Route path="offer/:id" element={<Offer />} />
                    </Route>

                    {/* Offers }}} */}

                    <Route element={<ProtectedRoute />}>
                        <Route path="gen-key" element={<GenKey />} />
                        <Route path="key-input" element={<KeyInput />} />
                        <Route element={<PrivateKeyRoute />}>
                            <Route path="messages" element={<MessagesLayout />}>
                                <Route path="new" element={<NewMessage />} />
                                <Route
                                    path=":recepientId"
                                    element={<MessagesLayout />}
                                />
                                <Route index element={<EmptyMessage />} />
                            </Route>
                        </Route>
                    </Route>

                    <Route element={<ProtectedRoute />}>
                        <Route
                            path="notifications"
                            element={<Notifications />}
                        />
                    </Route>

                    <Route path="listings/:listingId">
                        <Route index element={<Listing />} />

                        <Route element={<ProtectedRoute />}>
                            <Route path="edit" element={<EditListing />} />
                        </Route>
                        <Route path="pictures" element={<ListingPictures />} />
                        <Route
                            path="edit-pictures"
                            element={<EditListingPictures />}
                        />
                        <Route
                            path="upload-pictures"
                            element={<CreateListingPictures />}
                        />
                    </Route>

                    <Route element={<ProtectedRoute />}>
                        <Route path="new-listing" element={<NewListing />} />
                    </Route>

                    <Route
                        path="reviews/:revieweeId"
                        element={<ReviewsPage />}
                    />

                    <Route path="search/:stype?/:sfor?" element={<Search />} />
                    <Route path="listing-pictures">
                        <Route index element={<ListingPictures />} />
                        <Route
                            path=":productid"
                            element={<ListingPictures />}
                        />
                    </Route>

                    <Route element={<ProtectedRoute />}>
                        <Route path="profile">
                            <Route index element={<Profile />} />
                            <Route path=":profileId" element={<Profile />} />
                        </Route>
                    </Route>

                    <Route path="admin" element={<Admin />} />
                    <Route
                        path="admin/swagger-ui"
                        element={<SwaggerUIPage />}
                    />

                    <Route path="*" element={<NotFound />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="protected" element={<Index />} />
                    </Route>

                    <Route element={<ProtectedRoute />}>
                        <Route path="watchlist" element={<Watchlist />} />
                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default Router;
