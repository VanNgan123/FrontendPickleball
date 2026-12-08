import { Box, Button, Container, IconButton } from "@mui/material";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperClass } from "swiper/types";
import { Autoplay, EffectFade } from "swiper/modules";
import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import banner1 from "../../assets/banner/banner1.webp";
import banner2 from "../../assets/banner/banner2.jpg";
import banner3 from "../../assets/banner/banner3.webp";
import banner4 from "../../assets/banner/banner4.jpg";
import SidebarCategory from "../SlideBar";

// Anh banner la dai rong 2.40:1 (1920x799 / 2716x1130). Khung phai bam sat ty le do,
// neu khong backgroundSize:"cover" se cat mat hai ben - truoc day khung 1.85:1 cat ~23%.
const BANNER_ASPECT = "2.4 / 1";
// 520px = 10 muc x 52px cua SidebarCategory, de hai cot trong luoi bang nhau.
const BANNER_HEIGHT_LG = 520;

const mainSlides = [
  {
    id: 1,
    image: banner1,
  },
  {
    id: 2,
    image: banner2,
  },
  {
    id: 3,
    image: banner3,
  },
  {
    id: 4,
    image: banner4,
  },
];

const Banner = () => {
  const navigate = useNavigate();
  // Swiper 12: lay instance qua onSwiper. Dat ref len <Swiper> roi goi
  // ref.current.swiper khong con dang tin, do la ly do 2 nut mui ten khong chay.
  const swiperRef = useRef<SwiperClass | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handlePrev = () => {
    swiperRef.current?.slidePrev();
  };

  const handleNext = () => {
    swiperRef.current?.slideNext();
  };

  const goToSlide = (index: number) => {
    // Khong dung slideToLoop vi da bo che do loop
    swiperRef.current?.slideTo(index);
  };

  return (
    <Box sx={{ width: "100%", bgcolor: "#fff", position: "relative", pt: { xs: 2, md: 1.5 }, pb: { xs: 2, md: 4 } }}>
      <Container maxWidth="xl">
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "320px minmax(0, 1fr)" },
            gap: { xs: 2, lg: 1.5 },
            alignItems: "stretch",
          }}
        >
          {/* 520px = dung 10 muc x 52px cua SidebarCategory, khong thua khoang trang
              va khong cat mat muc nao (SlideBar dung overflow: hidden). */}
          <Box sx={{ display: { xs: "none", lg: "block" }, height: BANNER_HEIGHT_LG }}>
            <SidebarCategory />
          </Box>

          <Box
            sx={{
              position: "relative",
              minWidth: 0,
              width: "100%",
              // Duoi lg: khung tu gian theo ty le anh nen khong cat gi.
              // Tu lg: cao co dinh de thang hang voi sidebar.
              height: { xs: "auto", lg: BANNER_HEIGHT_LG },
              aspectRatio: { xs: BANNER_ASPECT, lg: "auto" },
              minHeight: { xs: 190, sm: 250, lg: 0 },
              borderRadius: { xs: "18px", md: "24px" },
              overflow: "hidden",
              bgcolor: "#0F172A",
              boxShadow: "0 22px 44px rgba(15,23,42,0.16)",
            }}
          >
            <Swiper
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              modules={[Autoplay, EffectFade]}
              autoplay={{
                delay: 4800,
                disableOnInteraction: false,
                // Dung khi re chuot de nguoi dung kip doc banner
                pauseOnMouseEnter: true,
              }}
              // `rewind` chu KHONG phai `loop`: loop nhan ban slide de chay vong,
              // ket hop voi effect="fade" thi Swiper ket sau mot lan chuyen.
              // rewind cho ket qua giong het (het slide thi quay ve dau) ma on dinh.
              rewind
              effect="fade"
              onSlideChange={(swiper) => setActiveIndex(swiper.realIndex)}
              style={{ height: "100%" }}
            >
              {mainSlides.map((slide) => (
                <SwiperSlide key={slide.id}>
                  <Box sx={{ position: "relative", height: "100%", overflow: "hidden" }}>
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        backgroundImage: `url(${slide.image})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                        bgcolor: "#0F172A",
                      }}
                    />
                  </Box>
                </SwiperSlide>
              ))}
            </Swiper>

            <Button
              onClick={() => navigate("/products")}
              sx={{
                // Nam giua theo chieu ngang, nam tren hang cham chi bao
                position: "absolute",
                left: "50%",
                bottom: { xs: 42, md: 58 },
                transform: "translateX(-50%)",
                zIndex: 4,
                // Kieu "bong bong": kinh mo co blur, nhin xuyen thay anh banner
                // nen khong che mat thiet ke goc.
                bgcolor: "rgba(15,23,42,0.34)",
                backdropFilter: "blur(12px) saturate(150%)",
                WebkitBackdropFilter: "blur(12px) saturate(150%)",
                border: "1.5px solid rgba(255,255,255,0.55)",
                color: "#fff",
                px: { xs: 2.6, md: 3.4 },
                py: { xs: 0.9, md: 1.1 },
                borderRadius: 999,
                fontSize: { xs: 13, md: 15 },
                fontWeight: 900,
                letterSpacing: 0.3,
                textShadow: "0 1px 6px rgba(15,23,42,0.5)",
                boxShadow:
                  "0 10px 30px rgba(15,23,42,0.32), inset 0 1px 0 rgba(255,255,255,0.45)",
                transition: "all 220ms ease",
                "&:hover": {
                  bgcolor: "#84CC16",
                  color: "#0F172A",
                  borderColor: "#84CC16",
                  textShadow: "none",
                  transform: "translateX(-50%) translateY(-3px)",
                  boxShadow: "0 14px 34px rgba(132,204,22,0.45)",
                },
              }}
            >
              Mua ngay
            </Button>

            <IconButton
              onClick={handlePrev}
              aria-label="Banner trước"
              sx={{
                position: "absolute",
                left: { xs: 10, lg: 14 },
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 3,
                width: { xs: 38, md: 44 },
                height: { xs: 38, md: 44 },
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.88)",
                color: "#0F766E",
                border: "1px solid #E2E8F0",
                boxShadow: "0 8px 20px rgba(15,23,42,0.12)",
                "&:hover": { bgcolor: "#84CC16", color: "#0F172A", borderColor: "#84CC16" },
              }}
            >
              <ChevronLeft size={23} />
            </IconButton>

            <IconButton
              onClick={handleNext}
              aria-label="Banner tiếp theo"
              sx={{
                position: "absolute",
                right: { xs: 10, lg: 14 },
                top: "50%",
                transform: "translateY(-50%)",
                zIndex: 3,
                width: { xs: 38, md: 44 },
                height: { xs: 38, md: 44 },
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.88)",
                color: "#0F766E",
                border: "1px solid #E2E8F0",
                boxShadow: "0 8px 20px rgba(15,23,42,0.12)",
                "&:hover": { bgcolor: "#84CC16", color: "#0F172A", borderColor: "#84CC16" },
              }}
            >
              <ChevronRight size={23} />
            </IconButton>

            <Box
              sx={{
                position: "absolute",
                left: "50%",
                bottom: { xs: 16, lg: 22 },
                transform: "translateX(-50%)",
                zIndex: 3,
                display: "flex",
                alignItems: "center",
                gap: 1,
              }}
            >
              {mainSlides.map((slide, index) => (
                <Box
                  key={slide.id}
                  role="button"
                  aria-label={`Chuyển tới banner ${index + 1}`}
                  aria-current={activeIndex === index}
                  onClick={() => goToSlide(index)}
                  sx={{
                    width: activeIndex === index ? 30 : 9,
                    height: 9,
                    borderRadius: 99,
                    cursor: "pointer",
                    // Cham chua chon phai la mau sang: banner co anh nen toi (do sam, navy)
                    // nen mau navy mo truoc day gan nhu vo hinh.
                    bgcolor: activeIndex === index ? "#84CC16" : "rgba(255,255,255,0.55)",
                    boxShadow: "0 1px 4px rgba(15,23,42,0.45)",
                    "&:hover": {
                      bgcolor: activeIndex === index ? "#84CC16" : "rgba(255,255,255,0.85)",
                    },
                    transition: "all 180ms ease",
                  }}
                />
              ))}
            </Box>
          </Box>
        </Box>
      </Container >
    </Box >
  );
};

export default Banner;
