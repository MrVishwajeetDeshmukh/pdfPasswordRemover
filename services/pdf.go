package services

import (
	"fmt"
	"io"

	"github.com/pdfcpu/pdfcpu/pkg/api"
	"github.com/pdfcpu/pdfcpu/pkg/pdfcpu/model"
)

func DecryptPDFStream(rs io.ReadSeeker, w io.Writer, password string) error {
	conf := model.NewDefaultConfiguration()
	conf.UserPW = password
	conf.OwnerPW = password

	err := api.Decrypt(rs, w, conf)
	if err != nil {
		return fmt.Errorf("decryption failed (check password): %w", err)
	}

	return nil
}
