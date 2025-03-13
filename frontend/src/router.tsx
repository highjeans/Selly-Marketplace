import { BrowserRouter, Route, Routes } from 'react-router';

import RootLayout from './layouts/root.tsx';

import Index from './pages/index';
import GDPRPolicy from './pages/gdpr-policy';

import Login from './pages/auth/login';
import SignUp from './pages/auth/signup';
import SignUpSuccess from './pages/auth/signup-success';
import SignUpActivate from './pages/auth/signup-activate';
import ForgotPassword from './pages/auth/forgot-password';
import ForgotPasswordSuccess from './pages/auth/forgot-password-success';
import Profile from './pages/profile';

import NewListing from './pages/listings/new-listing';
import EditListing from './pages/listings/edit-listing';
import Listing from './pages/listings/listing';
import OffersTest from './pages/offers/OffersTest';
import Search from './pages/search';

import NotFound from './pages/not-found';
import ProtectedRoute from './components/ProtectedRoute';
import ListingPictures from './pages/listingPictures/listing-pictures.tsx';
import CreateListingPictures from './pages/listingPictures/create-listing-pictures.tsx';
import EditListingPictures from './pages/listingPictures/edit-listing-pictures.tsx';
import MessagesLayout from './layouts/messages';
import EmptyMessage from './pages/messages/empty.tsx';
import OfferCreate from './pages/offers/OfferCreate.tsx';

import MessageView from './pages/messages/message.tsx';
import ReviewsPage from './pages/Reviewpage/ReviewsPage.tsx';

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
                    </Route>

                    <Route
                        path="new-offer/:id"
                        element={<OfferCreate />}
                    ></Route>

                    <Route path="reviews" element={<ReviewsPage />} />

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

                    <Route path="offertest" element={<OffersTest />}></Route>

                    <Route path="search/:stype?/:sfor?" element={<Search />} />
                    <Route path="listing-pictures">
                        <Route index element={<ListingPictures />} />
                        <Route
                            path=":productid"
                            element={<ListingPictures />}
                        />
                    </Route>

                    <Route path="profile">
                        <Route index element={<Profile />} />
                        <Route path=":profileid" element={<Profile />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                    <Route element={<ProtectedRoute />}>
                        <Route path="protected" element={<Index />} />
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
            </Routes>
        </BrowserRouter>
    );
}

export default Router;
